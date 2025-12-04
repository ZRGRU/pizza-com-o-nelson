
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const AVATARS_DIR = path.join(UPLOADS_DIR, 'avatars');

// Senha padrão hash: "123"
const DEFAULT_PASSWORD_HASH = "$2b$10$WlAqtFTTNV9Fl62SiIIhsOLqDA2DoKqHScNP0zqTi3J2GWX0XsnKu";


// --- Setup ---
// Garante que as pastas de uploads existam
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);
if (!fs.existsSync(AVATARS_DIR)) fs.mkdirSync(AVATARS_DIR);


// --- Multer Config ---
const proofStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${uuidv4()}-${file.originalname}`)
});
const avatarStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, AVATARS_DIR),
    filename: (req, file, cb) => cb(null, `${req.params.id}-${Date.now()}${path.extname(file.originalname)}`)
});
const uploadProof = multer({ storage: proofStorage });
const uploadAvatar = multer({ storage: avatarStorage });


// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serve static files from the root
app.use('/uploads', express.static(UPLOADS_DIR)); // Serve os arquivos de comprovante e avatares

// --- Database Helper Functions ---
const readDB = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
const writeDB = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');

const titleCase = (str) => {
    if (!str) return '';
    const smallWords = /^(a|e|o|um|uma|com|de|da|do|dos|das|em|por|para)$/i;
    return str.split(' ').map((word, index) => {
        if (index > 0 && smallWords.test(word)) {
            return word.toLowerCase();
        }
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }).join(' ');
};


// --- Auth Routes ---
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    const user = db.users.find(u => u.email === email);

    if (user && bcrypt.compareSync(password, user.password)) {
        const { password, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
    } else {
        res.status(401).json({ message: 'Credenciais inválidas. Verifique seu email e senha.' });
    }
});

app.post('/api/auth/register', (req, res) => {
    const { name, email, password, universityId } = req.body;
    const db = readDB();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Formato de e-mail inválido.' });
    }

    if (db.users.some(u => u.email === email)) {
        return res.status(400).json({ message: 'Este email já está cadastrado.' });
    }

    const saltRounds = 10;
    const hashedPassword = bcrypt.hashSync(password, saltRounds);

    const newUser = {
        id: uuidv4(),
        name: titleCase(name),
        email,
        password: hashedPassword,
        universityId,
        role: 'participant', // Padrão é participante. Apenas Admin promove.
        avatarUrl: '',
    };

    db.users.push(newUser);
    writeDB(db);

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
});


// --- User Routes ---
// Helper to propagate user updates throughout the db
const updateUserAndPropagate = (userId, updatedUserData) => {
    const db = readDB();
    let updatedUser = null;
    
    // 1. Update user in the main users array
    db.users = db.users.map(u => {
        if (u.id === userId) {
            updatedUser = { ...u, ...updatedUserData };
            return updatedUser;
        }
        return u;
    });

    if (!updatedUser) return null; // User not found

    // 2. Propagate changes to all events
    const { password, ...userPublicData } = updatedUser; // Don't embed password in events
    db.events.forEach(event => {
        // Update organizer info
        if (event.organizer.id === userId) {
            event.organizer = { ...event.organizer, ...userPublicData };
        }
        // Update participant info
        event.participants.forEach(participant => {
            if (participant.user.id === userId) {
                participant.user = { ...participant.user, ...userPublicData };
            }
        });
    });

    writeDB(db);
    return userPublicData; // Return updated user without password
};

// Get All Users (Admin Only)
app.get('/api/users', (req, res) => {
    const db = readDB();
    // Remove passwords
    const safeUsers = db.users.map(u => {
        const { password, ...rest } = u;
        return rest;
    });
    res.json(safeUsers);
});

app.put('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const { name, email, universityId } = req.body;

    const updatedData = {
        name: titleCase(name),
        email,
        universityId
    };

    const updatedUser = updateUserAndPropagate(id, updatedData);

    if (updatedUser) {
        res.json(updatedUser);
    } else {
        res.status(404).json({ message: 'Usuário não encontrado.' });
    }
});

app.post('/api/users/:id/avatar', uploadAvatar.single('avatar'), (req, res) => {
    const { id } = req.params;
    const avatarFile = req.file;

    if (!avatarFile) {
        return res.status(400).json({ message: 'Nenhum arquivo de avatar enviado.' });
    }

    const avatarUrl = `/uploads/avatars/${avatarFile.filename}`;
    const updatedUser = updateUserAndPropagate(id, { avatarUrl });

    if (updatedUser) {
        res.json(updatedUser);
    } else {
        res.status(404).json({ message: 'Usuário não encontrado.' });
    }
});

// Rota de Promoção/Rebaixamento (Agora usada pelo Admin)
app.post('/api/users/:id/role', (req, res) => {
    const { id } = req.params;
    const { role } = req.body; // 'organizer' or 'participant'

    if (!['organizer', 'participant', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Papel inválido.' });
    }

    const updatedUser = updateUserAndPropagate(id, { role });

    if (updatedUser) {
        res.json(updatedUser);
    } else {
        res.status(404).json({ message: 'Usuário não encontrado.' });
    }
});

// Rota de Reset de Senha (Admin)
app.post('/api/users/:id/reset-password', (req, res) => {
    const { id } = req.params;
    const db = readDB();
    const userIndex = db.users.findIndex(u => u.id === id);

    if (userIndex === -1) {
        return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    db.users[userIndex].password = DEFAULT_PASSWORD_HASH;
    writeDB(db);

    res.json({ message: 'Senha resetada com sucesso para "123".' });
});


// --- Event Routes ---
app.get('/api/events', (req, res) => {
    const db = readDB();
    const sortedEvents = db.events.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sortedEvents);
});

app.post('/api/events', (req, res) => {
    const { organizer, ...rest } = req.body;
    const db = readDB();
    // Ensure organizer object has all fields, especially new ones like avatarUrl
    const fullOrganizer = db.users.find(u => u.id === organizer.id);
    if (!fullOrganizer) {
        return res.status(404).json({ message: 'Organizador não encontrado.' });
    }
    const { password, ...organizerPublicData } = fullOrganizer;

    const newEvent = { 
        ...rest, 
        id: uuidv4(), 
        createdAt: new Date().toISOString(),
        organizer: organizerPublicData,
        title: titleCase(rest.title)
    };
    
    // O organizador entra como participante, mas com status PENDENTE
    // Ele deve enviar o comprovante também para transparência.
    newEvent.participants[0].user = organizerPublicData;
    newEvent.participants[0].paymentStatus = 'pending'; 

    db.events.unshift(newEvent);
    writeDB(db);
    res.status(201).json(newEvent);
});


app.put('/api/events/:id', (req, res) => {
    const { id } = req.params;
    const db = readDB();
    const eventIndex = db.events.findIndex(e => e.id === id);

    if (eventIndex === -1) {
        return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    // Apply title casing on update
    if (req.body.title) {
        req.body.title = titleCase(req.body.title);
    }

    db.events[eventIndex] = { ...db.events[eventIndex], ...req.body };
    writeDB(db);
    res.json(db.events[eventIndex]);
});

app.delete('/api/events/:id', (req, res) => {
    const { id } = req.params;
    const db = readDB();
    const initialLength = db.events.length;
    db.events = db.events.filter(e => e.id !== id);

    if (db.events.length === initialLength) {
        return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    writeDB(db);
    res.status(204).send(); // No Content
});

// --- Participant Routes ---
const updateEventAndRespond = (res, eventId, updateLogic) => {
    const db = readDB();
    const eventIndex = db.events.findIndex(e => e.id === eventId);
    if (eventIndex === -1) {
        return res.status(404).json({ message: 'Evento não encontrado.' });
    }
    
    db.events[eventIndex] = updateLogic(db.events[eventIndex], db); // Pass full db if needed
    
    writeDB(db);
    res.json(db.events[eventIndex]);
};

app.post('/api/events/:id/join', (req, res) => {
    const { id } = req.params;
    const { user } = req.body;
    updateEventAndRespond(res, id, (event, db) => {
        if (!event.participants.some(p => p.user.id === user.id)) {
            // Fetch full user object to ensure all data (like avatar) is present
            const fullUser = db.users.find(u => u.id === user.id);
            if(fullUser) {
                const { password, ...userPublicData } = fullUser;
                event.participants.push({ user: userPublicData, paymentStatus: 'pending' });
            }
        }
        return event;
    });
});

app.post('/api/events/:id/leave', (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;
    updateEventAndRespond(res, id, (event) => {
        event.participants = event.participants.filter(p => p.user.id !== userId);
        return event;
    });
});

app.post('/api/events/:id/proof', uploadProof.single('proof'), (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;
    const proofFile = req.file;

    if (!proofFile) {
        return res.status(400).json({ message: 'Nenhum arquivo enviado.' });
    }
    
    const proofPath = `/uploads/${proofFile.filename}`;

    updateEventAndRespond(res, id, (event) => {
        const participant = event.participants.find(p => p.user.id === userId);
        if (participant) {
            participant.paymentStatus = 'paid';
            participant.proofOfPaymentUrl = proofPath;
        }
        return event;
    });
});

app.post('/api/events/:id/payment', (req, res) => {
    const { id } = req.params;
    const { userId, status, reason } = req.body;
    updateEventAndRespond(res, id, (event) => {
        const participant = event.participants.find(p => p.user.id === userId);
        if (participant) {
            participant.paymentStatus = status;
            if (status === 'rejected') {
                participant.rejectionReason = reason;
            } else {
                delete participant.rejectionReason;
            }
        }
        return event;
    });
});

app.post('/api/events/:id/close', (req, res) => {
    const { id } = req.params;
    updateEventAndRespond(res, id, (event) => {
        event.isClosed = true;
        return event;
    });
});

// --- Feedback Route ---
app.post('/api/feedback', (req, res) => {
    const { feedbackText, userId } = req.body;
    if (!feedbackText) {
        return res.status(400).json({ message: 'O texto de feedback não pode estar vazio.' });
    }

    const db = readDB();
    const newFeedback = {
        id: uuidv4(),
        text: feedbackText,
        userId: userId || 'anonymous',
        createdAt: new Date().toISOString()
    };
    db.feedback.push(newFeedback);
    writeDB(db);

    res.status(201).json({ message: 'Feedback recebido com sucesso. Obrigado!' });
});


// --- Serve React App ---
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Servidor Pizza Split rodando na porta ${PORT}`);
    console.log(`Acesse: http://localhost:${PORT}`);
});
