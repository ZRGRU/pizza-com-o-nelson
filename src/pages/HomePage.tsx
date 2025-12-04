import React from 'react';
import Button from '../components/common/Button';
import { useAuth } from '../contexts/AuthContext';
import { useEvents } from '../contexts/EventContext';
import { Route } from '../App';
import { Event } from '../types';
import Avatar from '../components/common/Avatar';

interface HomePageProps {
  setRoute: (route: Route) => void;
  navigateToEventDetail: (eventId: string) => void;
}

const EventCard: React.FC<{ event: Event, onClick: () => void }> = ({ event, onClick }) => (
    <div 
        className="bg-white border border-gray-200 rounded-xl shadow-md p-6 hover:border-brand-yellow hover:shadow-lg transition-all cursor-pointer flex flex-col"
        onClick={onClick}
    >
        <div className="flex-grow">
            <h3 className="text-xl font-bold text-brown-dark">{event.title}</h3>
            <div className="flex items-center space-x-2 text-gray-600 mt-2">
                <Avatar src={event.organizer.avatarUrl} name={event.organizer.name} size="xs" />
                <span>{event.organizer.name}</span>
            </div>
            <p className="text-gray-600 mt-1">Data limite: {new Date(event.deadline).toLocaleDateString('pt-BR')}</p>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
            <span className="text-lg font-semibold text-brown-dark">{event.participants.length} participante(s)</span>
            {event.isClosed ? (
              <span className="text-sm font-medium bg-gray-200 text-gray-800 px-3 py-1 rounded-full">Fechado</span>
            ) : (
              <span className="text-sm font-medium bg-green-100 text-green-800 px-3 py-1 rounded-full">Ativo</span>
            )}
        </div>
    </div>
);


const HomePage: React.FC<HomePageProps> = ({ setRoute, navigateToEventDetail }) => {
  const { isAuthenticated, user } = useAuth();
  const { events, loading, error } = useEvents();

  const activeEvents = events.filter(e => !e.isClosed);

  return (
    <div className="space-y-8">
      {isAuthenticated && (
         <div className="text-center md:text-left">
            <h2 className="text-4xl font-bold tracking-tight">Bem-vindo(a) de volta, {user?.name}!</h2>
            <p className="text-gray-600 mt-2">Pronto para organizar a próxima pizza?</p>
         </div>
      )}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Eventos Ativos</h2>
        {isAuthenticated && user?.role === 'organizer' && (
            <Button variant="primary" onClick={() => setRoute('createEvent')}>
              Criar Novo Evento
            </Button>
        )}
      </div>

      {loading ? (
        <div className="p-10 text-center">
          <p className="text-gray-600 text-lg">Carregando eventos...</p>
        </div>
      ) : error ? (
        <div className="p-10 text-center bg-red-100 text-red-700 rounded-lg">
          <p>{error}</p>
        </div>
      ) : activeEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeEvents.map(event => (
                <EventCard key={event.id} event={event} onClick={() => navigateToEventDetail(event.id)} />
            ))}
        </div>
      ) : (
        <div className="p-10 text-center border-2 border-dashed border-gray-300 rounded-2xl bg-white/50">
            <p className="text-gray-600">
            Nenhum evento de pizza ativo no momento.
            </p>
            {isAuthenticated && user?.role === 'organizer' ? (
            <p className="text-gray-500 mt-2">
                Clique em "Criar Novo Evento" para começar a organizar!
            </p>
            ) : !isAuthenticated && (
            <p className="text-gray-500 mt-2">
                <button onClick={() => setRoute('login')} className="text-brand-yellow hover:underline font-semibold">Faça login</button> para ver ou criar eventos.
            </p>
            )}
        </div>
      )}
    </div>
  );
};

export default HomePage;