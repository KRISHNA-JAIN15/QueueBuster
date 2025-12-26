import { v4 as uuidv4 } from 'uuid';
import { Token, QueueStats, User, Business } from '@/types';

// In-memory storage (in production, use a real database)
const queues: Map<string, { tokens: Token[]; nextNumber: number; isOpen: boolean }> = new Map();
const users: Map<string, User> = new Map();
const businesses: Map<string, Business> = new Map();

// Initialize a demo queue
const DEMO_QUEUE_CODE = 'demo-clinic';
queues.set(DEMO_QUEUE_CODE, { tokens: [], nextNumber: 1, isOpen: true });

export function getQueue(queueCode: string) {
  if (!queues.has(queueCode)) {
    queues.set(queueCode, { tokens: [], nextNumber: 1, isOpen: true });
  }
  return queues.get(queueCode)!;
}

export function generateToken(queueCode: string, customerName?: string, phoneNumber?: string): Token {
  const queue = getQueue(queueCode);
  
  const token: Token = {
    id: uuidv4(),
    number: queue.nextNumber,
    status: 'waiting',
    createdAt: new Date(),
    customerName,
    phoneNumber,
  };
  
  queue.tokens.push(token);
  queue.nextNumber++;
  
  return token;
}

export function getTokens(queueCode: string): Token[] {
  const queue = getQueue(queueCode);
  return queue.tokens;
}

export function getWaitingTokens(queueCode: string): Token[] {
  const queue = getQueue(queueCode);
  return queue.tokens.filter(t => t.status === 'waiting');
}

export function getServingToken(queueCode: string): Token | undefined {
  const queue = getQueue(queueCode);
  return queue.tokens.find(t => t.status === 'serving');
}

export function updateTokenStatus(
  queueCode: string, 
  tokenId: string, 
  status: Token['status'],
  additionalData?: Partial<Token>
): Token | null {
  const queue = getQueue(queueCode);
  const tokenIndex = queue.tokens.findIndex(t => t.id === tokenId);
  
  if (tokenIndex === -1) return null;
  
  queue.tokens[tokenIndex] = {
    ...queue.tokens[tokenIndex],
    status,
    ...additionalData,
  };
  
  return queue.tokens[tokenIndex];
}

export function getNextWaitingToken(queueCode: string): Token | null {
  const waiting = getWaitingTokens(queueCode);
  if (waiting.length === 0) return null;
  return waiting.sort((a, b) => a.number - b.number)[0];
}

export function getQueueStats(queueCode: string): QueueStats {
  const queue = getQueue(queueCode);
  const tokens = queue.tokens;
  
  const completed = tokens.filter(t => t.status === 'completed');
  const waiting = tokens.filter(t => t.status === 'waiting');
  const noShows = tokens.filter(t => t.status === 'no-show');
  
  // Calculate average wait time from completed tokens
  let totalWaitTime = 0;
  let validCompletedCount = 0;
  
  completed.forEach(token => {
    if (token.servedAt && token.createdAt) {
      const waitTime = new Date(token.servedAt).getTime() - new Date(token.createdAt).getTime();
      totalWaitTime += waitTime;
      validCompletedCount++;
    }
  });
  
  const avgWaitTime = validCompletedCount > 0 
    ? Math.round(totalWaitTime / validCompletedCount / 60000) // Convert to minutes
    : 0;
  
  return {
    totalServed: completed.length,
    totalWaiting: waiting.length,
    averageWaitTime: avgWaitTime,
    noShowCount: noShows.length,
  };
}

export function calculateEstimatedWaitTime(queueCode: string, position: number): number {
  const queue = getQueue(queueCode);
  const completed = queue.tokens.filter(t => t.status === 'completed');
  
  // Get last 3 service times
  const recentCompleted = completed
    .filter(t => t.servedAt && t.completedAt)
    .slice(-3);
  
  if (recentCompleted.length === 0) {
    return position * 5; // Default 5 minutes per customer
  }
  
  let totalServiceTime = 0;
  recentCompleted.forEach(token => {
    if (token.servedAt && token.completedAt) {
      const serviceTime = new Date(token.completedAt).getTime() - new Date(token.servedAt).getTime();
      totalServiceTime += serviceTime;
    }
  });
  
  const avgServiceTime = totalServiceTime / recentCompleted.length / 60000; // Convert to minutes
  return Math.round(position * avgServiceTime);
}

export function resetQueue(queueCode: string): void {
  queues.set(queueCode, { tokens: [], nextNumber: 1, isOpen: true });
}

export function setQueueStatus(queueCode: string, isOpen: boolean): void {
  const queue = getQueue(queueCode);
  queue.isOpen = isOpen;
}

export function getQueueStatus(queueCode: string): boolean {
  const queue = getQueue(queueCode);
  return queue.isOpen;
}

// User management
export function createUser(email: string, password: string, name: string, businessName: string): User {
  const id = uuidv4();
  const user: User = { id, email, name, businessName, password };
  users.set(email, user);
  
  // Create a business for the user
  const queueCode = businessName.toLowerCase().replace(/\s+/g, '-') + '-' + id.slice(0, 6);
  const business: Business = {
    id: uuidv4(),
    name: businessName,
    ownerId: id,
    queueCode,
    isOpen: true,
    createdAt: new Date(),
  };
  businesses.set(id, business);
  queues.set(queueCode, { tokens: [], nextNumber: 1, isOpen: true });
  
  return user;
}

export function getUserByEmail(email: string): User | undefined {
  return users.get(email);
}

export function getBusinessByOwnerId(ownerId: string): Business | undefined {
  return businesses.get(ownerId);
}

export function generateQueueCode(): string {
  return uuidv4().slice(0, 8);
}
