import React from 'react';
import { useEvents } from '../contexts/EventContext';
import { Route } from '../App';
import { Event } from '../types';

interface HistoryPageProps {
  setRoute: (route: Route) => void;
  navigateToEventDetail: (eventId: string) => void;
}

const EventCard: React.FC<{ event: Event, onClick: () => void }> = ({ event, onClick }) => (
    <div 
        className="bg-white border border-gray-200 rounded-xl shadow-md p-6 hover:border-gray-400 hover:shadow-lg transition-all cursor-pointer"
        onClick={onClick}
    >
        <h3 className="text-xl font-bold text-brown-dark">{event.title}</h3>
        <p className="text-gray-600 mt-2">Organizado por: {event.organizer.name}</p>
        <p className="text-gray-600">Finalizado em: {new Date(event.deadline).toLocaleDateString('pt-BR')}</p>
        <div className="mt-4 flex justify-between items-center">
            <span className="text-lg font-semibold text-brown-dark">{event.participants.filter(p=>p.paymentStatus==='confirmed').length} participante(s) pagos</span>
            <span className="text-sm font-medium bg-gray-200 text-gray-800 px-3 py-1 rounded-full">Fechado</span>
        </div>
    </div>
);


const HistoryPage: React.FC<HistoryPageProps> = ({ setRoute, navigateToEventDetail }) => {
  const { events, loading, error } = useEvents();
  const closedEvents = events.filter(e => e.isClosed);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Histórico de Eventos</h2>
      </div>

      {loading ? (
        <div className="p-10 text-center">
          <p className="text-gray-600 text-lg">Carregando histórico...</p>
        </div>
      ) : error ? (
        <div className="p-10 text-center bg-red-100 text-red-700 rounded-lg">
          <p>{error}</p>
        </div>
      ) : closedEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {closedEvents.map(event => (
                <EventCard key={event.id} event={event} onClick={() => navigateToEventDetail(event.id)} />
            ))}
        </div>
      ) : (
        <div className="p-10 text-center border-2 border-dashed border-gray-300 rounded-2xl bg-white/50">
            <p className="text-gray-600">
                Nenhum evento foi fechado ainda.
            </p>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
