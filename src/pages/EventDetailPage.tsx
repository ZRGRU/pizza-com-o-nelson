import React, { useState } from 'react';
import { Route } from '../App';
import { Event, Participant, PaymentStatus } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useEvents } from '../contexts/EventContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Avatar from '../components/common/Avatar';

interface EventDetailPageProps {
  event: Event;
  setRoute: (route: Route) => void;
  navigateToEditEvent: (eventId: string) => void;
}

const statusStyles: { [key in PaymentStatus]: string } = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-blue-100 text-blue-800',
    confirmed: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};

const statusLabels: { [key in PaymentStatus]: string } = {
    pending: 'Pendente',
    paid: 'Enviado',
    confirmed: 'Confirmado',
    rejected: 'Rejeitado',
};


const EventDetailPage: React.FC<EventDetailPageProps> = ({ event, setRoute, navigateToEditEvent }) => {
  const { user, isAuthenticated } = useAuth();
  const { joinEvent, leaveEvent, deleteEvent, uploadProof, updatePaymentStatus, closeEvent, promoteUser } = useEvents();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  
  const isOrganizer = user?.id === event.organizer.id;
  const currentUserParticipant = event.participants.find(p => p.user.id === user?.id);

  const now = new Date();
  const inscriptionDeadline = new Date(event.inscriptionDeadline);
  const paymentDeadline = new Date(event.deadline);
  const inscriptionOpen = now <= inscriptionDeadline;
  const canPay = !inscriptionOpen; // Pagamentos liberados apenas após o fim das inscrições

  // Lógica de cálculo dinâmico
  const numParticipants = event.participants.length;
  const totalSlicesNeeded = numParticipants > 0 ? numParticipants * event.slicesPerPerson : 0;
  const pizzasNeeded = numParticipants > 0 ? Math.ceil(totalSlicesNeeded / event.slicesPerPizza) : 0;
  const totalCost = pizzasNeeded * event.pricePerPizza;
  const costPerPerson = numParticipants > 0 ? totalCost / numParticipants : 0;
  
  const totalRaised = event.participants
    .filter(p => p.paymentStatus === 'confirmed')
    .reduce((sum) => sum + costPerPerson, 0);

  const handleJoin = () => {
    if (user) joinEvent(event.id, user);
  };

  const handleLeave = () => {
    if (user) leaveEvent(event.id, user.id);
  };
  
  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (file && user) {
        setUploading(true);
        try {
            await uploadProof(event.id, user.id, file);
            alert("Comprovante enviado com sucesso!");
            setFile(null);
        } catch (error) {
            alert("Falha ao enviar comprovante.");
        } finally {
            setUploading(false);
        }
    }
  }

  const handlePaymentStatusUpdate = async (participantId: string, status: PaymentStatus) => {
    let reason = '';
    if (status === 'rejected') {
        reason = prompt("Por favor, informe o motivo da rejeição:") || "Motivo não informado.";
    }
    await updatePaymentStatus(event.id, participantId, status, reason);
  }

  const handleCloseEvent = async () => {
    if (window.confirm('Tem certeza que deseja fechar este evento?')) {
        await closeEvent(event.id);
    }
  }
  
  const handlePromoteUser = async (userId: string) => {
    if(window.confirm('Tem certeza que deseja promover este usuário a organizador? Ele terá permissão para criar e gerenciar seus próprios eventos.')) {
      try {
        await promoteUser(userId);
        alert('Usuário promovido com sucesso!');
      } catch (err: any) {
        alert(`Falha ao promover usuário: ${err.message}`);
      }
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Tem certeza que deseja cancelar este evento? Esta ação não pode ser desfeita.')) {
        try {
            await deleteEvent(event.id);
            alert('Evento cancelado com sucesso!');
            setRoute('home');
        } catch (err: any) {
            alert(`Falha ao cancelar o evento: ${err.message}`);
        }
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(event.paymentDetails);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Falha ao copiar', err);
    }
  };


  return (
    <div className="space-y-8">
      <div>
        <button onClick={() => setRoute('home')} className="text-brand-yellow hover:underline mb-4 font-semibold">&larr; Voltar para todos os eventos</button>
        <div className="flex items-center space-x-4">
            <h2 className="text-4xl font-bold tracking-tight">{event.title}</h2>
            {event.isClosed && <span className="text-lg font-bold bg-gray-200 text-gray-800 px-4 py-1 rounded-full">FECHADO</span>}
        </div>
        <div className="flex items-center space-x-2 text-gray-600 mt-2">
            <Avatar src={event.organizer.avatarUrl} name={event.organizer.name} size="sm" />
            <span>Organizado por: {event.organizer.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Coluna Principal */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <h3 className="text-xl font-bold mb-4">Detalhes do Evento</h3>
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:space-x-8 space-y-2 sm:space-y-0">
                 <div className={`p-3 rounded-lg flex-1 border ${inscriptionOpen ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                    <p className="text-sm text-gray-500 font-semibold uppercase">Fim das Inscrições</p>
                    <p className="text-lg font-bold">{inscriptionDeadline.toLocaleString('pt-BR')}</p>
                    {inscriptionOpen ? (
                        <span className="text-xs font-bold text-green-700">● Abertas</span>
                    ) : (
                        <span className="text-xs font-bold text-red-700">● Encerradas</span>
                    )}
                 </div>
                 <div className="p-3 rounded-lg flex-1 border bg-white border-gray-200">
                    <p className="text-sm text-gray-500 font-semibold uppercase">Fim dos Pagamentos</p>
                    <p className="text-lg font-bold">{paymentDeadline.toLocaleString('pt-BR')}</p>
                 </div>
              </div>

              <div>
                <div className="flex justify-between items-end mb-1">
                    <strong className="text-gray-500">Instruções de Pagamento:</strong>
                    <button onClick={copyToClipboard} className="text-sm text-brand-yellow font-semibold hover:underline focus:outline-none">
                        {copySuccess ? 'Copiado!' : 'Copiar'}
                    </button>
                </div>
                <p className="whitespace-pre-wrap p-3 bg-cream rounded-md border border-gray-200 font-mono text-sm">{event.paymentDetails}</p>
              </div>
            </div>
             {isOrganizer && !event.isClosed && (
                <div className="mt-6 pt-4 border-t border-gray-200 flex space-x-4">
                    <Button variant="primary" onClick={() => navigateToEditEvent(event.id)}>Editar Evento</Button>
                    <Button variant="secondary" onClick={handleDelete}>Cancelar Evento</Button>
                    <Button variant="primary" onClick={handleCloseEvent}>Fechar Evento</Button>
                </div>
            )}
          </Card>

          <Card>
              <h3 className="text-xl font-bold mb-4">{event.isClosed ? 'Relatório Final' : 'Painel do Organizador'}</h3>
              <div className="space-y-4">
                  <h4 className="font-semibold text-lg">Participantes ({event.participants.length})</h4>
                  <ul className="space-y-3">
                      {(event.isClosed ? event.participants.filter(p => p.paymentStatus === 'confirmed') : event.participants).map(p => (
                          <li key={p.user.id} className="flex items-center space-x-4 bg-cream/50 p-3 rounded-lg">
                            <Avatar src={p.user.avatarUrl} name={p.user.name} />
                              <div className="flex-grow">
                                  <div className="flex items-center space-x-2">
                                    <p className="font-semibold">{p.user.name}</p>
                                    {p.user.role === 'organizer' && (
                                        <span className="text-xs font-bold bg-brand-yellow/50 text-yellow-900 px-2 py-0.5 rounded-full">Organizador</span>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-600">{p.user.email}</p>
                                  {p.rejectionReason && <p className="text-sm text-red-600 mt-1">Motivo: {p.rejectionReason}</p>}
                              </div>
                              <div className="flex items-center space-x-2 flex-shrink-0">
                                  <span className={`px-3 py-1 text-sm rounded-full font-medium ${statusStyles[p.paymentStatus]}`}>
                                      {statusLabels[p.paymentStatus]}
                                  </span>
                                  {isOrganizer && !event.isClosed && (
                                      <>
                                        <Button 
                                            variant="secondary" 
                                            size="sm" 
                                            disabled={!p.proofOfPaymentUrl} 
                                            onClick={() => window.open(p.proofOfPaymentUrl, '_blank')}
                                        >
                                            Ver
                                        </Button>
                                        <Button size="sm" disabled={p.paymentStatus === 'confirmed'} onClick={() => handlePaymentStatusUpdate(p.user.id, 'confirmed')}>✅</Button>
                                        <Button variant="secondary" size="sm" disabled={p.paymentStatus === 'rejected'} onClick={() => handlePaymentStatusUpdate(p.user.id, 'rejected')}>❌</Button>
                                        {p.user.role !== 'organizer' && (
                                          <Button size="sm" onClick={() => handlePromoteUser(p.user.id)}>Promover</Button>
                                        )}
                                      </>
                                  )}
                              </div>
                          </li>
                      ))}
                      {event.isClosed && event.participants.filter(p=>p.paymentStatus === 'confirmed').length === 0 && (
                        <p className="text-gray-500 text-center p-4">Nenhum pagamento foi confirmado para este evento.</p>
                      )}
                  </ul>
              </div>
          </Card>

        </div>

        {/* Coluna Lateral */}
        <div className="space-y-6">
          <Card>
            <h3 className="text-xl font-bold mb-4">Cálculo da Pizza</h3>
            <div className="space-y-4">
              <div>
                <p className="text-gray-500">Pizzas necessárias</p>
                <p className="text-2xl font-bold">{pizzasNeeded} ({event.slicesPerPizza} fatias cada)</p>
              </div>
              <div>
                <p className="text-gray-500">Custo Total</p>
                <p className="text-2xl font-bold">R$ {totalCost.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-500">Valor por Pessoa</p>
                <p className="text-3xl font-bold text-brand-yellow">R$ {costPerPerson.toFixed(2)}</p>
              </div>
               {isOrganizer && (
                 <div>
                    <p className="text-gray-500">Total Arrecadado (Confirmado)</p>
                    <p className="text-2xl font-bold text-green-600">R$ {totalRaised.toFixed(2)}</p>
                </div>
               )}
            </div>
          </Card>
          
          <Card>
             <h3 className="text-xl font-bold mb-4">Sua Participação</h3>
             {!isAuthenticated ? (
                <p className="text-center text-gray-600">
                    <button onClick={() => setRoute('login')} className="text-brand-yellow hover:underline font-semibold">Faça login</button> para participar.
                </p>
             ) : event.isClosed ? (
                <p className="text-center text-gray-600">Este evento está fechado.</p>
             ) : isOrganizer ? (
                <p className="text-center text-gray-600">Você é o organizador deste evento.</p>
             ) : currentUserParticipant ? (
                <div className="space-y-4">
                    {/* Botão de Sair: Só se a inscrição estiver aberta */}
                    <Button 
                        variant="secondary" 
                        className="w-full" 
                        onClick={handleLeave}
                        disabled={!inscriptionOpen}
                        title={!inscriptionOpen ? "Inscrições encerradas, não é possível sair." : ""}
                    >
                        Sair do Evento
                    </Button>
                    
                    {/* Área de Pagamento: Só se a inscrição estiver FECHADA */}
                    {canPay ? (
                        ['pending', 'rejected'].includes(currentUserParticipant.paymentStatus) && (
                            <form onSubmit={handleFileUpload} className="space-y-2 pt-4 border-t">
                                <p className="text-sm font-bold text-green-700 mb-2">Pagamentos Liberados!</p>
                                <label className="text-sm font-medium text-gray-600">Enviar comprovante:</label>
                                <Input id="proof" type="file" label="" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} />
                                <Button type="submit" size="sm" className="w-full" disabled={!file || uploading}>{uploading ? 'Enviando...' : 'Enviar Comprovante'}</Button>
                            </form>
                        )
                    ) : (
                        <div className="bg-yellow-50 p-3 rounded text-center text-sm text-yellow-800 border border-yellow-200">
                            O pagamento será liberado após o encerramento das inscrições ({inscriptionDeadline.toLocaleDateString()} às {inscriptionDeadline.toLocaleTimeString()}).
                        </div>
                    )}
                     {currentUserParticipant.paymentStatus === 'paid' && (
                         <p className="text-center text-blue-600 font-semibold mt-2">Comprovante enviado. Aguardando confirmação.</p>
                     )}
                     {currentUserParticipant.paymentStatus === 'confirmed' && (
                         <p className="text-center text-green-600 font-semibold mt-2">Pagamento confirmado! 🍕</p>
                     )}
                </div>
             ) : (
                 /* Botão de Participar: Só se a inscrição estiver aberta */
                 <Button 
                    variant="primary" 
                    className="w-full" 
                    onClick={handleJoin}
                    disabled={!inscriptionOpen}
                 >
                    {inscriptionOpen ? 'Participar do Evento' : 'Inscrições Encerradas'}
                </Button>
             )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;