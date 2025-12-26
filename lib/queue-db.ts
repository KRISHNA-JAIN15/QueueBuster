import { v4 as uuidv4 } from 'uuid';
import connectDB from './mongodb';
import { User, Business, Token, Queue, IUser, IBusiness, IToken } from './models';
import { Token as TokenType, QueueStats, User as UserType, Business as BusinessType } from '@/types';

// Helper to convert MongoDB document to plain object
function tokenToPlain(token: IToken): TokenType {
  return {
    id: token._id.toString(),
    number: token.number,
    status: token.status,
    createdAt: token.createdAt,
    servedAt: token.servedAt,
    completedAt: token.completedAt,
    estimatedWaitTime: token.estimatedWaitTime,
    customerName: token.customerName,
    phoneNumber: token.phoneNumber,
  };
}

function userToPlain(user: IUser): UserType {
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    businessName: user.businessName,
    password: user.password,
  };
}

function businessToPlain(business: IBusiness): BusinessType {
  return {
    id: business._id.toString(),
    name: business.name,
    ownerId: business.ownerId.toString(),
    queueCode: business.queueCode,
    isOpen: business.isOpen,
    createdAt: business.createdAt,
  };
}

// Initialize or get queue
export async function getQueue(queueCode: string) {
  await connectDB();
  
  let queue = await Queue.findOne({ queueCode });
  
  if (!queue) {
    queue = await Queue.create({
      queueCode,
      nextNumber: 1,
      isOpen: true,
    });
  }
  
  return queue;
}

// Generate a new token
export async function generateToken(
  queueCode: string,
  customerName?: string,
  phoneNumber?: string
): Promise<TokenType> {
  await connectDB();
  
  const queue = await getQueue(queueCode);
  
  const token = await Token.create({
    queueCode,
    number: queue.nextNumber,
    status: 'waiting',
    customerName,
    phoneNumber,
  });
  
  // Increment next number
  await Queue.updateOne({ queueCode }, { $inc: { nextNumber: 1 } });
  
  return tokenToPlain(token);
}

// Get all tokens for a queue
export async function getTokens(queueCode: string): Promise<TokenType[]> {
  await connectDB();
  
  const tokens = await Token.find({ queueCode }).sort({ number: 1 });
  return tokens.map(tokenToPlain);
}

// Get waiting tokens
export async function getWaitingTokens(queueCode: string): Promise<TokenType[]> {
  await connectDB();
  
  const tokens = await Token.find({ queueCode, status: 'waiting' }).sort({ number: 1 });
  return tokens.map(tokenToPlain);
}

// Get currently serving token
export async function getServingToken(queueCode: string): Promise<TokenType | undefined> {
  await connectDB();
  
  const token = await Token.findOne({ queueCode, status: 'serving' });
  return token ? tokenToPlain(token) : undefined;
}

// Update token status
export async function updateTokenStatus(
  queueCode: string,
  tokenId: string,
  status: TokenType['status'],
  additionalData?: Partial<TokenType>
): Promise<TokenType | null> {
  await connectDB();
  
  const updateData: Record<string, unknown> = { status };
  
  if (additionalData?.servedAt) {
    updateData.servedAt = additionalData.servedAt;
  }
  if (additionalData?.completedAt) {
    updateData.completedAt = additionalData.completedAt;
  }
  
  const token = await Token.findByIdAndUpdate(
    tokenId,
    updateData,
    { new: true }
  );
  
  return token ? tokenToPlain(token) : null;
}

// Get next waiting token
export async function getNextWaitingToken(queueCode: string): Promise<TokenType | null> {
  await connectDB();
  
  const token = await Token.findOne({ queueCode, status: 'waiting' }).sort({ number: 1 });
  return token ? tokenToPlain(token) : null;
}

// Get queue statistics
export async function getQueueStats(queueCode: string): Promise<QueueStats> {
  await connectDB();
  
  const tokens = await Token.find({ queueCode });
  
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
    ? Math.round(totalWaitTime / validCompletedCount / 60000)
    : 0;
  
  return {
    totalServed: completed.length,
    totalWaiting: waiting.length,
    averageWaitTime: avgWaitTime,
    noShowCount: noShows.length,
  };
}

// Calculate estimated wait time
export async function calculateEstimatedWaitTime(queueCode: string, position: number): Promise<number> {
  await connectDB();
  
  const completedTokens = await Token.find({
    queueCode,
    status: 'completed',
    servedAt: { $exists: true },
    completedAt: { $exists: true },
  })
    .sort({ completedAt: -1 })
    .limit(3);
  
  if (completedTokens.length === 0) {
    return position * 5; // Default 5 minutes per customer
  }
  
  let totalServiceTime = 0;
  completedTokens.forEach(token => {
    if (token.servedAt && token.completedAt) {
      const serviceTime = new Date(token.completedAt).getTime() - new Date(token.servedAt).getTime();
      totalServiceTime += serviceTime;
    }
  });
  
  const avgServiceTime = totalServiceTime / completedTokens.length / 60000;
  return Math.round(position * avgServiceTime);
}

// Reset queue
export async function resetQueue(queueCode: string): Promise<void> {
  await connectDB();
  
  await Token.deleteMany({ queueCode });
  await Queue.updateOne({ queueCode }, { nextNumber: 1, isOpen: true });
}

// Set queue status (open/close)
export async function setQueueStatus(queueCode: string, isOpen: boolean): Promise<void> {
  await connectDB();
  
  await Queue.updateOne({ queueCode }, { isOpen });
  // Also update the business if exists
  await Business.updateOne({ queueCode }, { isOpen });
}

// Get queue status
export async function getQueueStatus(queueCode: string): Promise<boolean> {
  await connectDB();
  
  const queue = await getQueue(queueCode);
  return queue.isOpen;
}

// User management
export async function createUser(
  email: string,
  password: string,
  name: string,
  businessName: string
): Promise<UserType> {
  await connectDB();
  
  const user = await User.create({
    email,
    password,
    name,
    businessName,
  });
  
  // Create a business for the user
  const queueCode = businessName.toLowerCase().replace(/\s+/g, '-') + '-' + user._id.toString().slice(0, 6);
  
  await Business.create({
    name: businessName,
    ownerId: user._id,
    queueCode,
    isOpen: true,
  });
  
  // Create the queue
  await Queue.create({
    queueCode,
    nextNumber: 1,
    isOpen: true,
  });
  
  return userToPlain(user);
}

// Get user by email
export async function getUserByEmail(email: string): Promise<UserType | undefined> {
  await connectDB();
  
  const user = await User.findOne({ email: email.toLowerCase() });
  return user ? userToPlain(user) : undefined;
}

// Get business by owner ID
export async function getBusinessByOwnerId(ownerId: string): Promise<BusinessType | undefined> {
  await connectDB();
  
  const business = await Business.findOne({ ownerId });
  return business ? businessToPlain(business) : undefined;
}

// Generate queue code
export function generateQueueCode(): string {
  return uuidv4().slice(0, 8);
}

// Get token by ID
export async function getTokenById(tokenId: string): Promise<TokenType | null> {
  await connectDB();
  
  const token = await Token.findById(tokenId);
  return token ? tokenToPlain(token) : null;
}

// Get all businesses
export async function getAllBusinesses(): Promise<BusinessType[]> {
  await connectDB();
  
  const businesses = await Business.find({});
  return businesses.map(businessToPlain);
}

// Get business by queue code
export async function getBusinessByQueueCode(queueCode: string): Promise<BusinessType | undefined> {
  await connectDB();
  
  const business = await Business.findOne({ queueCode });
  return business ? businessToPlain(business) : undefined;
}
