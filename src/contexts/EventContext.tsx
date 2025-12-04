import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { Event, User, PaymentStatus } from '../types';
import { api } from '../services/api';

interface EventContextType {
  events: Event[];
  loading: boolean;
  error: string | null;
  getEventById: (id: string) => Event | undefined;
  addEvent: (newEventData: Omit<Event, 'id' | 'createdAt'>) => Promise<void>;
  updateEvent: (eventId: string, updatedData: Partial<Event>) => Promise<void>;
  deleteEvent: (eventId: string) => Promise<void>;
  joinEvent: (eventId: string, user: User) => Promise<void>;
  leaveEvent: (eventId: string, userId: string) => Promise<void>;
  uploadProof: (eventId: string, userId: string, file: File) => Promise<void>;
  updatePaymentStatus: (eventId: string, userId: string, status: PaymentStatus, reason?: string) => Promise<void>;
  closeEvent: (eventId: string) => Promise<void>;
  promoteUser: (userId: string) => Promise<void>;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

export const EventProvider = ({ children }: { children?: ReactNode }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getEvents();
      setEvents(data);
    } catch (err) {
      setError('Falha ao carregar os eventos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const getEventById = (id: string) => {
    return events.find(event => event.id === id);
  };
  
  const updateLocalEvent = (updatedEvent: Event) => {
    setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };

  const addEvent = async (newEventData: Omit<Event, 'id' | 'createdAt'>) => {
    const fullEventData = { ...newEventData, createdAt: new Date() };
    await api.addEvent(fullEventData);
    await fetchEvents(); // Recarrega a lista para mostrar o novo evento
  };
  
  const updateEvent = async (eventId: string, updatedData: Partial<Event>) => {
    await api.updateEvent(eventId, updatedData);
    await fetchEvents(); // Recarrega a lista
  };
  
  const deleteEvent = async (eventId: string) => {
    await api.deleteEvent(eventId);
    await fetchEvents(); // Recarrega a lista
  };

  const joinEvent = async (eventId: string, user: User) => {
    const updatedEvent = await api.joinEvent(eventId, user);
    updateLocalEvent(updatedEvent);
  };

  const leaveEvent = async (eventId: string, userId: string) => {
    const updatedEvent = await api.leaveEvent(eventId, userId);
    updateLocalEvent(updatedEvent);
  };

  const uploadProof = async (eventId: string, userId: string, file: File) => {
    const updatedEvent = await api.uploadProof(eventId, userId, file);
    updateLocalEvent(updatedEvent);
  }

  const updatePaymentStatus = async (eventId: string, userId: string, status: PaymentStatus, reason?: string) => {
    const updatedEvent = await api.updatePaymentStatus(eventId, userId, status, reason);
    updateLocalEvent(updatedEvent);
  }
  
  const closeEvent = async (eventId: string) => {
    const updatedEvent = await api.closeEvent(eventId);
    updateLocalEvent(updatedEvent);
  }

  const promoteUser = async (userId: string) => {
    await api.promoteUserToOrganizer(userId);
    await fetchEvents(); // Recarrega tudo para refletir a nova role em todos os lugares
  }

  return (
    <EventContext.Provider value={{ events, loading, error, getEventById, addEvent, updateEvent, deleteEvent, joinEvent, leaveEvent, uploadProof, updatePaymentStatus, closeEvent, promoteUser }}>
      {children}
    </EventContext.Provider>
  );
};

export const useEvents = () => {
  const context = useContext(EventContext);
  if (context === undefined) {
    throw new Error('useEvents deve ser usado dentro de um EventProvider');
  }
  return context;
};
