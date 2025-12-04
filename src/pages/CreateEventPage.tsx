
import React, { useState } from 'react';
import { Route } from '../App';
import { useAuth } from '../contexts/AuthContext';
import { useEvents } from '../contexts/EventContext';
import { Event } from '../types';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';

interface CreateEventPageProps {
  setRoute: (route: Route) => void;
}

const CreateEventPage: React.FC<CreateEventPageProps> = ({ setRoute }) => {
  const { user } = useAuth();
  const { addEvent } = useEvents();
  
  const [title, setTitle] = useState('');
  const [pricePerPizza, setPricePerPizza] = useState('');
  const [slicesPerPizza, setSlicesPerPizza] = useState('8');
  const [slicesPerPerson, setSlicesPerPerson] = useState('3');
  const [inscriptionDeadline, setInscriptionDeadline] = useState('');
  const [deadline, setDeadline] = useState('');
  const [paymentDetails, setPaymentDetails] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const newEventData: Omit<Event, 'id' | 'createdAt'> = {
      title,
      pricePerPizza: parseFloat(pricePerPizza),
      slicesPerPizza: parseInt(slicesPerPizza),
      slicesPerPerson: parseInt(slicesPerPerson),
      inscriptionDeadline: new Date(inscriptionDeadline),
      deadline: new Date(deadline),
      paymentDetails,
      organizer: user,
      // O organizador entra no evento, mas o status de pagamento é PENDENTE
      // para que ele também precise enviar o comprovante e confirmar para transparência.
      participants: [{ user, paymentStatus: 'pending' }], 
      isClosed: false,
    };

    await addEvent(newEventData);
    setRoute('home');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold tracking-tight">Criar Novo Evento</h2>
        <Button variant="secondary" onClick={() => setRoute('home')}>
            Cancelar
        </Button>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            id="title"
            label="Título do Evento"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Ex: Pizza de Sexta-feira"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              id="pricePerPizza"
              label="Preço por Pizza (R$)"
              type="number"
              value={pricePerPizza}
              onChange={(e) => setPricePerPizza(e.target.value)}
              required
              placeholder="55.00"
              step="0.01"
            />
             <Input
              id="slicesPerPizza"
              label="Fatias por Pizza"
              type="number"
              value={slicesPerPizza}
              onChange={(e) => setSlicesPerPizza(e.target.value)}
              required
              placeholder="8"
            />
             <Input
              id="slicesPerPerson"
              label="Fatias por Pessoa"
              type="number"
              value={slicesPerPerson}
              onChange={(e) => setSlicesPerPerson(e.target.value)}
              required
              placeholder="3"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Input
              id="inscriptionDeadline"
              label="Data Limite para Inscrição"
              type="datetime-local"
              value={inscriptionDeadline}
              onChange={(e) => setInscriptionDeadline(e.target.value)}
              required
            />
             <Input
              id="deadline"
              label="Data Limite para Pagamento"
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="paymentDetails" className="block text-sm font-medium text-gray-600 mb-2">
                Instruções de Pagamento
            </label>
            <textarea
                id="paymentDetails"
                value={paymentDetails}
                onChange={(e) => setPaymentDetails(e.target.value)}
                required
                placeholder="Ex: Chave PIX: seu.email@dominio.com"
                rows={3}
                className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-brown-dark placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow transition"
            />
          </div>
          <Button type="submit" variant="primary" className="w-full">
            Criar Evento
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default CreateEventPage;
