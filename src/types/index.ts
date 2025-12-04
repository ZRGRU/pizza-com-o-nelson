
export type UserRole = 'participant' | 'organizer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  universityId?: string; // e.g., matrícula
  role: UserRole;
  avatarUrl?: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'confirmed' | 'rejected';

export interface Participant {
  user: User;
  paymentStatus: PaymentStatus;
  proofOfPaymentUrl?: string; // Link para a imagem/PDF do comprovante
  rejectionReason?: string;
}

export interface Event {
  id: string;
  title: string;
  createdAt: Date;
  inscriptionDeadline: Date; // Prazo para entrar/sair
  deadline: Date; // Prazo para pagar
  pricePerPizza: number;
  slicesPerPizza: number;
  slicesPerPerson: number;
  paymentDetails: string; // e.g., Chave PIX, dados bancários
  organizer: User;
  participants: Participant[];
  isClosed: boolean;
}
