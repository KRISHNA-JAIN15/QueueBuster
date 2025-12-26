import { NextResponse } from 'next/server';
import { 
  generateToken, 
  getTokens, 
  getServingToken, 
  getQueueStats,
  calculateEstimatedWaitTime,
  getWaitingTokens,
  getQueueStatus
} from '@/lib/queue';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  
  try {
    const tokens = getTokens(code);
    const servingToken = getServingToken(code);
    const stats = getQueueStats(code);
    const isOpen = getQueueStatus(code);
    
    return NextResponse.json({
      success: true,
      data: {
        tokens,
        currentServing: servingToken?.number || null,
        stats,
        isOpen,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to get queue data' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  
  try {
    const body = await request.json();
    const { customerName, phoneNumber } = body;
    
    // Check if queue is open
    const isOpen = getQueueStatus(code);
    if (!isOpen) {
      return NextResponse.json(
        { success: false, error: 'Queue is currently closed' },
        { status: 400 }
      );
    }
    
    const token = generateToken(code, customerName, phoneNumber);
    
    // Calculate position and estimated wait time
    const waitingTokens = getWaitingTokens(code);
    const position = waitingTokens.filter(t => t.number < token.number).length + 1;
    const estimatedWaitTime = calculateEstimatedWaitTime(code, position);
    
    return NextResponse.json({
      success: true,
      data: {
        token,
        position,
        estimatedWaitTime,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to generate token' },
      { status: 500 }
    );
  }
}
