import React, { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import Button from './common/Button';

const Feedback: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setStatus('sending');
    try {
      await api.submitFeedback(feedbackText, user?.id);
      setStatus('success');
      setFeedbackText('');
      setTimeout(() => {
        setIsOpen(false);
        setStatus('idle');
      }, 2000); // Fecha o modal após 2 segundos de sucesso
    } catch (err) {
      setStatus('error');
    }
  };

  if (isOpen) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-brown-dark">Enviar Feedback</h3>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
          </div>
          {status === 'success' ? (
            <div className="text-center p-4">
              <p className="text-lg font-semibold text-green-700">Obrigado pelo seu feedback!</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Digite sua sugestão ou relate um problema..."
                rows={5}
                className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-brown-dark placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-yellow transition"
                disabled={status === 'sending'}
              />
              {status === 'error' && <p className="text-sm text-red-600 mt-2">Ocorreu um erro. Por favor, tente novamente.</p>}
              <div className="flex justify-end space-x-4 mt-4">
                <Button type="button" variant="secondary" onClick={() => setIsOpen(false)} disabled={status === 'sending'}>
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" disabled={status === 'sending' || !feedbackText.trim()}>
                  {status === 'sending' ? 'Enviando...' : 'Enviar'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsOpen(true)}
      className="fixed bottom-6 right-6 bg-brand-yellow text-brown-dark h-14 w-14 rounded-full shadow-lg flex items-center justify-center hover:bg-opacity-90 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-yellow z-40"
      aria-label="Enviar Feedback"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    </button>
  );
};

export default Feedback;
