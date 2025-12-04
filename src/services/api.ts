
import { User, Event, PaymentStatus, UserRole } from "../types";

const API_BASE_URL = ''; // A API está no mesmo host, então o caminho é relativo

const handleResponse = async (response: Response) => {
  if (response.status === 204) return; // No content for DELETE
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Ocorreu um erro na API.');
  }
  return data;
};

export const api = {
  login: async (email: string, password_sent: string): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password_sent }),
    });
    return handleResponse(response);
  },

  register: async (userData: Omit<User, 'id' | 'role' | 'avatarUrl'> & { password_sent: string }): Promise<User> => {
    const { password_sent, ...rest } = userData;
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...rest, password: password_sent }),
    });
    return handleResponse(response);
  },
  
  // Admin - Get all users
  getAllUsers: async (): Promise<User[]> => {
    const response = await fetch(`${API_BASE_URL}/api/users`);
    return handleResponse(response);
  },

  updateUser: async (userId: string, userData: Partial<Pick<User, 'name' | 'email' | 'universityId'>>): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  uploadAvatar: async (userId: string, avatarFile: File): Promise<User> => {
    const formData = new FormData();
    formData.append('avatar', avatarFile);
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/avatar`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse(response);
  },

  updateUserRole: async (userId: string, role: UserRole): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/role`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    return handleResponse(response);
  },

  resetUserPassword: async (userId: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/reset-password`, {
      method: 'POST',
    });
    return handleResponse(response);
  },

  promoteUserToOrganizer: async (userId: string): Promise<User> => {
     // Wrapper para manter compatibilidade com código anterior, mas agora usa a rota genérica
     return api.updateUserRole(userId, 'organizer');
  },

  getEvents: async (): Promise<Event[]> => {
    const response = await fetch(`${API_BASE_URL}/api/events`);
    return handleResponse(response);
  },
  
  addEvent: async (newEventData: Omit<Event, 'id' | 'createdAt'>): Promise<Event> => {
    const response = await fetch(`${API_BASE_URL}/api/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEventData),
    });
    return handleResponse(response);
  },
  
  updateEvent: async (eventId: string, updatedData: Partial<Event>): Promise<Event> => {
    const response = await fetch(`${API_BASE_URL}/api/events/${eventId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
    });
    return handleResponse(response);
  },

  deleteEvent: async (eventId: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/events/${eventId}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },

  joinEvent: async (eventId: string, user: User): Promise<Event> => {
    const response = await fetch(`${API_BASE_URL}/api/events/${eventId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user }),
    });
    return handleResponse(response);
  },

  leaveEvent: async (eventId: string, userId: string): Promise<Event> => {
    const response = await fetch(`${API_BASE_URL}/api/events/${eventId}/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
    });
    return handleResponse(response);
  },
  
  uploadProof: async (eventId: string, userId: string, file: File): Promise<Event> => {
    const formData = new FormData();
    formData.append('userId', userId);
    formData.append('proof', file);

    const response = await fetch(`${API_BASE_URL}/api/events/${eventId}/proof`, {
        method: 'POST',
        body: formData,
    });
    return handleResponse(response);
  },
  
  updatePaymentStatus: async (eventId: string, userId: string, status: PaymentStatus, reason?: string): Promise<Event> => {
    const response = await fetch(`${API_BASE_URL}/api/events/${eventId}/payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status, reason }),
    });
    return handleResponse(response);
  },

  closeEvent: async (eventId: string): Promise<Event> => {
    const response = await fetch(`${API_BASE_URL}/api/events/${eventId}/close`, {
      method: 'POST',
    });
    return handleResponse(response);
  },

  submitFeedback: async (feedbackText: string, userId?: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feedbackText, userId }),
    });
    return handleResponse(response);
  }
};
