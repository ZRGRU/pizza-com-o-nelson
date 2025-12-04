
import React, { useState } from 'react';
import { Route } from '../App';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';

interface LoginPageProps {
  setRoute: (route: Route) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ setRoute }) => {
  const [email, setEmail] = useState('');
  const [password_sent, setPassword] = useState('');
  const { login, loading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login({ email, password_sent });
    if (success) {
      setRoute('home');
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <h2 className="text-2xl font-bold text-center mb-6">Acessar sua Conta</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <p className="text-red-600 bg-red-100 p-3 rounded-lg text-center">{error}</p>}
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
            id="password"
            label="Senha"
            type="password"
            value={password_sent}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="********"
            disabled={loading}
          />
          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>
        <p className="text-center mt-6 text-sm text-gray-500">
          Não tem uma conta?{' '}
          <button onClick={() => setRoute('register')} className="font-semibold text-brand-yellow hover:underline" disabled={loading}>
            Cadastre-se
          </button>
        </p>
      </Card>
    </div>
  );
};

export default LoginPage;
