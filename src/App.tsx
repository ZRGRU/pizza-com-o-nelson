
import React, { useState } from 'react';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import CreateEventPage from './pages/CreateEventPage';
import EventDetailPage from './pages/EventDetailPage';
import EditEventPage from './pages/EditEventPage';
import HistoryPage from './pages/HistoryPage';
import AdminPage from './pages/AdminPage';
import { useAuth } from './contexts/AuthContext';
import { useEvents } from './contexts/EventContext';
import Button from './components/common/Button';
import Avatar from './components/common/Avatar';
import Feedback from './components/Feedback';

export type Route = 'home' | 'login' | 'register' | 'profile' | 'editProfile' | 'createEvent' | 'eventDetail' | 'editEvent' | 'history' | 'admin';

const App: React.FC = () => {
  const [route, setRoute] = useState<Route>('home');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  
  const { isAuthenticated, user, logout } = useAuth();
  const { getEventById } = useEvents();

  const handleLogout = () => {
    logout();
    setRoute('home');
  };

  const navigateToEventDetail = (eventId: string) => {
    setSelectedEventId(eventId);
    setRoute('eventDetail');
  }
  
  const navigateToEditEvent = (eventId: string) => {
    setSelectedEventId(eventId);
    setRoute('editEvent');
  }

  const renderContent = () => {
    const homePageProps = { setRoute, navigateToEventDetail };
    switch (route) {
      case 'login':
        return <LoginPage setRoute={setRoute} />;
      case 'register':
        return <RegisterPage setRoute={setRoute} />;
      case 'history':
        return isAuthenticated ? <HistoryPage {...homePageProps} /> : <HomePage {...homePageProps} />;
      case 'profile':
        return isAuthenticated ? <ProfilePage setRoute={setRoute} /> : <HomePage {...homePageProps} />;
      case 'editProfile':
        return isAuthenticated ? <EditProfilePage setRoute={setRoute} /> : <HomePage {...homePageProps} />;
      case 'createEvent':
        return isAuthenticated && (user?.role === 'organizer' || user?.role === 'admin') ? <CreateEventPage setRoute={setRoute} /> : <HomePage {...homePageProps} />;
      case 'editEvent':
        const eventToEdit = selectedEventId ? getEventById(selectedEventId) : null;
        return eventToEdit && isAuthenticated && (user?.id === eventToEdit.organizer.id || user?.role === 'admin')
          ? <EditEventPage event={eventToEdit} setRoute={setRoute} /> 
          : <HomePage {...homePageProps} />;
      case 'eventDetail':
        const event = selectedEventId ? getEventById(selectedEventId) : null;
        return event ? <EventDetailPage event={event} setRoute={setRoute} navigateToEditEvent={navigateToEditEvent} /> : <HomePage {...homePageProps} />;
      case 'admin':
        return isAuthenticated && user?.role === 'admin' ? <AdminPage setRoute={setRoute} /> : <HomePage {...homePageProps} />;
      case 'home':
      default:
        return <HomePage {...homePageProps} />;
    }
  };

  return (
    <div className="min-h-screen w-full bg-cream text-brown-dark font-sans">
      <header className="bg-cream/80 backdrop-blur-md p-4 border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <nav className="container mx-auto flex justify-between items-center">
          <button onClick={() => setRoute('home')} className="flex items-center cursor-pointer">
             <img src="/src/resources/logo.png" alt="Pizza com o Nelson Logo" className="h-10 w-10 rounded-full mr-3 shadow-sm" />
             <h1 className="text-2xl font-bold text-brown-dark">
              Pizza com o Nelson
            </h1>
          </button>
          <div className="flex items-center space-x-4">
            {isAuthenticated && user ? (
              <>
                {user.role === 'admin' && (
                    <button onClick={() => setRoute('admin')} className="font-semibold text-purple-700 hover:text-purple-900 transition-colors">
                      Admin
                    </button>
                )}
                <button onClick={() => setRoute('history')} className="font-semibold hover:text-brand-yellow transition-colors">
                  Histórico
                </button>
                <button onClick={() => setRoute('profile')} className="flex items-center space-x-2 font-semibold hover:text-brand-yellow transition-colors">
                  <Avatar src={user.avatarUrl} name={user.name} size="sm" />
                  <span>{user.name.split(' ')[0]}</span>
                </button>
                <Button onClick={handleLogout} variant="secondary" size="sm">
                  Sair
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => setRoute('login')} variant="secondary">
                  Login
                </Button>
                <Button onClick={() => setRoute('register')} variant="primary">
                  Cadastrar
                </Button>
              </>
            )}
          </div>
        </nav>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        {renderContent()}
      </main>
      <Feedback />
    </div>
  );
};

export default App;
