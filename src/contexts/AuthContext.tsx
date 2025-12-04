
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/api';

type LoginCredentials = {
  email: string;
  password_sent: string;
}

type RegisterData = Omit<User, 'id' | 'role' | 'avatarUrl'> & {
    password_sent: string;
}

type UpdateUserData = Partial<Pick<User, 'name' | 'email' | 'universityId'>>;


interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  updateUser: (data: UpdateUserData) => Promise<boolean>;
  uploadAvatar: (avatarFile: File) => Promise<boolean>;
  logout: () => void;
  // Admin functions
  getAllUsers: () => Promise<User[]>;
  updateUserRole: (userId: string, role: UserRole) => Promise<boolean>;
  resetUserPassword: (userId: string) => Promise<boolean>;
  adminCreateUser: (data: RegisterData) => Promise<boolean>;
  
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children?: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const userData = await api.login(credentials.email, credentials.password_sent);
      setUser(userData);
      return true;
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro ao tentar fazer login.');
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  const register = async (data: RegisterData): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const newUser = await api.register(data);
      setUser(newUser);
      return true;
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro ao tentar se cadastrar.');
      return false;
    } finally {
      setLoading(false);
    }
  }

  const adminCreateUser = async (data: RegisterData): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      // Usa a mesma API de registro, mas NÃO atualiza o estado 'user' (não faz login)
      await api.register(data);
      return true;
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro ao criar o usuário.');
      return false;
    } finally {
      setLoading(false);
    }
  }

  const updateUser = async (data: UpdateUserData): Promise<boolean> => {
    if (!user) return false;
    setLoading(true);
    setError(null);
    try {
      const updatedUser = await api.updateUser(user.id, data);
      setUser(updatedUser);
      return true;
    } catch (err: any) {
      setError(err.message || 'Falha ao atualizar o perfil.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const uploadAvatar = async (avatarFile: File): Promise<boolean> => {
    if (!user) return false;
    setLoading(true);
    setError(null);
    try {
      const updatedUser = await api.uploadAvatar(user.id, avatarFile);
      setUser(updatedUser);
      // O EventContext precisará recarregar os eventos para refletir o novo avatar
      // mas como o usuário é atualizado, os componentes que o usam irão re-renderizar
      return true;
    } catch (err: any) {
      setError(err.message || 'Falha ao enviar o avatar.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getAllUsers = async (): Promise<User[]> => {
    return await api.getAllUsers();
  }

  const updateUserRole = async (userId: string, role: UserRole): Promise<boolean> => {
    try {
        await api.updateUserRole(userId, role);
        return true;
    } catch (e) {
        return false;
    }
  }

  const resetUserPassword = async (userId: string): Promise<boolean> => {
     try {
        await api.resetUserPassword(userId);
        return true;
    } catch (e) {
        return false;
    }
  }

  const logout = () => {
    setUser(null);
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, login, register, updateUser, uploadAvatar, logout, getAllUsers, updateUserRole, resetUserPassword, adminCreateUser, isAuthenticated, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
