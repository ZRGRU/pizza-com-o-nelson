
import React, { useEffect, useState } from 'react';
import { Route } from '../App';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import Input from '../components/common/Input';

interface AdminPageProps {
  setRoute: (route: Route) => void;
}

const AdminPage: React.FC<AdminPageProps> = ({ setRoute }) => {
  const { user, getAllUsers, updateUserRole, resetUserPassword, adminCreateUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para criação de usuário
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    const data = await getAllUsers();
    setUsers(data);
    setLoading(false);
  }

  if (!user || user.role !== 'admin') {
    setRoute('home');
    return null;
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await adminCreateUser({
        name: newName,
        email: newEmail,
        password_sent: newPassword,
        universityId: '' // Opcional na criação rápida
    });

    if (success) {
        alert('Usuário criado com sucesso!');
        setNewName('');
        setNewEmail('');
        setNewPassword('');
        setShowCreateForm(false);
        loadUsers();
    } else {
        alert('Erro ao criar usuário. Verifique se o e-mail já existe.');
    }
  }

  const handleToggleOrganizer = async (targetUser: User) => {
    const newRole = targetUser.role === 'organizer' ? 'participant' : 'organizer';
    const action = newRole === 'organizer' ? 'promover' : 'rebaixar';
    
    if (window.confirm(`Tem certeza que deseja ${action} ${targetUser.name} para ${newRole === 'organizer' ? 'Organizador' : 'Participante'}?`)) {
        const success = await updateUserRole(targetUser.id, newRole);
        if(success) {
            alert(`Usuário atualizado com sucesso.`);
            loadUsers();
        } else {
            alert('Falha ao atualizar usuário.');
        }
    }
  }

  const handleResetPassword = async (userId: string, userName: string) => {
      if(window.confirm(`Deseja resetar a senha de ${userName} para a senha padrão "123"?`)) {
          const success = await resetUserPassword(userId);
          if (success) {
              alert('Senha resetada com sucesso.');
          } else {
              alert('Erro ao resetar senha.');
          }
      }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Painel Administrativo</h2>

      {/* Seção de Criação de Usuário */}
      <Card>
        <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold">Gerenciamento de Usuários</h3>
            <div className="space-x-2">
                <Button size="sm" onClick={() => setShowCreateForm(!showCreateForm)} variant={showCreateForm ? 'secondary' : 'primary'}>
                    {showCreateForm ? 'Cancelar Criação' : 'Criar Novo Usuário'}
                </Button>
                <Button size="sm" onClick={loadUsers} variant="secondary">Atualizar Lista</Button>
            </div>
        </div>

        {showCreateForm && (
            <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg animate-fade-in">
                <h4 className="font-semibold mb-4 text-lg">Novo Usuário</h4>
                <form onSubmit={handleCreateUser} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                            id="newName" 
                            label="Nome Completo" 
                            value={newName} 
                            onChange={e => setNewName(e.target.value)} 
                            required 
                        />
                        <Input 
                            id="newEmail" 
                            label="E-mail" 
                            type="email"
                            value={newEmail} 
                            onChange={e => setNewEmail(e.target.value)} 
                            required 
                        />
                    </div>
                    <Input 
                        id="newPassword" 
                        label="Senha Inicial" 
                        type="password"
                        value={newPassword} 
                        onChange={e => setNewPassword(e.target.value)} 
                        required 
                        placeholder="Crie uma senha forte"
                    />
                    <div className="flex justify-end">
                        <Button type="submit" variant="primary">Salvar Usuário</Button>
                    </div>
                </form>
            </div>
        )}
      </Card>

      {/* Lista de Usuários */}
      <Card>
        {loading ? (
            <p className="text-center p-4">Carregando usuários...</p>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-200">
                            <th className="p-3 font-semibold text-gray-600">Usuário</th>
                            <th className="p-3 font-semibold text-gray-600">Email</th>
                            <th className="p-3 font-semibold text-gray-600">Permissão</th>
                            <th className="p-3 font-semibold text-gray-600">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="p-3 flex items-center space-x-3">
                                    <Avatar name={u.name} src={u.avatarUrl} size="sm" />
                                    <span>{u.name} {u.id === user.id && '(Você)'}</span>
                                </td>
                                <td className="p-3 text-sm">{u.email}</td>
                                <td className="p-3">
                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                        u.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                                        u.role === 'organizer' ? 'bg-brand-yellow/50 text-yellow-900' :
                                        'bg-gray-200 text-gray-800'
                                    }`}>
                                        {u.role === 'admin' ? 'Administrador' : u.role === 'organizer' ? 'Organizador' : 'Participante'}
                                    </span>
                                </td>
                                <td className="p-3 space-x-2">
                                    {u.role !== 'admin' && (
                                        <>
                                            <Button size="sm" variant="secondary" onClick={() => handleToggleOrganizer(u)}>
                                                {u.role === 'organizer' ? 'Remover Org.' : 'Tornar Org.'}
                                            </Button>
                                            <Button size="sm" className="bg-red-100 text-red-700 hover:bg-red-200" onClick={() => handleResetPassword(u.id, u.name)}>
                                                Resetar Senha
                                            </Button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </Card>
    </div>
  );
};

export default AdminPage;
