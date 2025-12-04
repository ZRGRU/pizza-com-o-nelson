import React from 'react';
import { Route } from '../App';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';

interface ProfilePageProps {
  setRoute: (route: Route) => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ setRoute }) => {
  const { user, logout } = useAuth();

  if (!user) {
    // Segurança extra, embora o App.tsx já proteja a rota
    setRoute('login');
    return null;
  }

  const handleLogout = () => {
    logout();
    setRoute('home');
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold tracking-tight mb-6">Meu Perfil</h2>
      <Card>
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
            <Avatar src={user.avatarUrl} name={user.name} size="xl" />
            <div className="space-y-4 flex-grow w-full">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Nome Completo</h3>
                <p className="text-lg">{user.name}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Email</h3>
                <p className="text-lg">{user.email}</p>
              </div>
              {user.universityId && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Matrícula</h3>
                  <p className="text-lg">{user.universityId}</p>
                </div>
              )}
               <div>
                <h3 className="text-sm font-medium text-gray-500">Permissão</h3>
                <p className="text-lg capitalize bg-brand-yellow/20 text-yellow-800 px-3 py-1 rounded-full inline-block font-semibold text-sm">{user.role}</p>
              </div>
              <div className="pt-4 flex space-x-4">
                 <Button variant="primary" onClick={() => setRoute('editProfile')}>Editar Perfil</Button>
                 <Button variant="secondary" onClick={handleLogout}>Sair</Button>
              </div>
            </div>
        </div>
      </Card>
    </div>
  );
};

export default ProfilePage;