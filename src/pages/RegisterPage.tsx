import React, { useState } from 'react';
import { Route } from '../App';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';

interface RegisterPageProps {
  setRoute: (route: Route) => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ setRoute }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password_sent, setPassword] = useState('');
  const [universityId, setUniversityId] = useState('');
  const { register, loading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await register({
        name,
        email,
        password_sent,
        universityId,
    });

    if (success) {
        setRoute('home');
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <h2 className="text-2xl font-bold text-center mb-6">Criar Nova Conta</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <p className="text-red-600 bg-red-100 p-3 rounded-lg text-center">{error}</p>}
          <Input
            id="name"
            label="Nome Completo"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Seu Nome Completo"
            disabled={loading}
          />
          <Input
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="seu.email@dominio.com"
            disabled={loading}
          />
          <Input
            id="universityId"
            label="Matrícula (Opcional)"
            type="text"
            value={universityId}
            onChange={(e) => setUniversityId(e.target.value)}
            placeholder="Sua matrícula da faculdade"
            disabled={loading}
          />
          <Input
            id="password"
            label="Senha"
            type="password"
            value={password_sent}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Crie uma senha forte"
            disabled={loading}
          />
          {/* FIX: Corrected closing tag typo from </AButton> to </Button> */}
          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? 'Criando conta...' : 'Criar Conta'}
          </Button>
        </form>
        <p className="text-center mt-6 text-sm text-gray-500">
          Já tem uma conta?{' '}
          <button onClick={() => setRoute('login')} className="font-semibold text-brand-yellow hover:underline" disabled={loading}>
            Faça login
          </button>
        </p>
      </Card>
    </div>
  );
};

export default RegisterPage;