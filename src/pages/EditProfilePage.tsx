import React, { useState, useEffect } from 'react';
import { Route } from '../App';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Avatar from '../components/common/Avatar';

interface EditProfilePageProps {
  setRoute: (route: Route) => void;
}

const EditProfilePage: React.FC<EditProfilePageProps> = ({ setRoute }) => {
  const { user, updateUser, uploadAvatar, loading, error } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [universityId, setUniversityId] = useState(user?.universityId || '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatarUrl || null);

  useEffect(() => {
    // Revoga o URL do objeto para evitar vazamentos de memória quando o componente é desmontado
    return () => {
      if (avatarPreview && avatarPreview.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  if (!user) {
    setRoute('login');
    return null;
  }
  
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let success = true;

    if (avatarFile) {
        success = await uploadAvatar(avatarFile);
    }
    
    if (success && (name !== user.name || email !== user.email || universityId !== user.universityId)) {
        success = await updateUser({ name, email, universityId });
    }

    if(success) {
        alert('Perfil atualizado com sucesso!');
        setRoute('profile');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
       <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold tracking-tight">Editar Perfil</h2>
        <Button variant="secondary" onClick={() => setRoute('profile')}>
            Cancelar
        </Button>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <p className="text-red-600 bg-red-100 p-3 rounded-lg text-center">{error}</p>}
          
          <div className="flex flex-col items-center space-y-4">
            <label htmlFor="avatar-upload" className="cursor-pointer">
              <Avatar src={avatarPreview || undefined} name={name} size="xl" className="ring-2 ring-offset-2 ring-offset-white ring-brand-yellow" />
            </label>
            <Input id="avatar-upload" type="file" label="" accept="image/png, image/jpeg" onChange={handleAvatarChange} className="hidden" />
            <Button type="button" size="sm" variant="secondary" onClick={() => document.getElementById('avatar-upload')?.click()}>
                Alterar Foto
            </Button>
          </div>

          <Input
            id="name"
            label="Nome Completo"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={loading}
          />
          <Input
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />
          <Input
            id="universityId"
            label="Matrícula (Opcional)"
            type="text"
            value={universityId}
            onChange={(e) => setUniversityId(e.target.value)}
            disabled={loading}
          />
          <div className="pt-2">
            <Button type="submit" variant="primary" className="w-full" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default EditProfilePage;
