export interface User {
  id: string;
  email: string;
  name: string;
  businessName: string;
  password?: string;
}

export interface Token {
  id: string;
  number: number;
  status: 'waiting' | 'serving' | 'completed' | 'no-show';
  createdAt: Date;
  servedAt?: Date;
  completedAt?: Date;
  estimatedWaitTime?: number;
  customerName?: string;
  phoneNumber?: string;
}

export interface QueueState {
  currentServing: number | null;
  tokens: Token[];
  isQueueOpen: boolean;
  averageServiceTime: number;
  lastServiceTimes: number[];
}

export interface Business {
  id: string;
  name: string;
  ownerId: string;
  queueCode: string;
  isOpen: boolean;
  createdAt: Date;
}

export interface QueueStats {
  totalServed: number;
  totalWaiting: number;
  averageWaitTime: number;
  noShowCount: number;
}
