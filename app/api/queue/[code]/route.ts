import { NextResponse } from 'next/server';
import { 
  generateToken, 
  getTokens, 
  getServingToken, 
  getQueueStats,
  calculateEstimatedWaitTime,
  getWaitingTokens,
  getQueueStatus
} from '@/lib/queue-db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  
  try {
    const tokens = await getTokens(code);
    const servingToken = await getServingToken(code);
    const stats = await getQueueStats(code);
    const isOpen = await getQueueStatus(code);
    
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
    const isOpen = await getQueueStatus(code);
    if (!isOpen) {
      return NextResponse.json(
        { success: false, error: 'Queue is currently closed' },
        { status: 400 }
      );
    }
    
    const token = await generateToken(code, customerName, phoneNumber);
    
    // Calculate position and estimated wait time
    const waitingTokens = await getWaitingTokens(code);
    const position = waitingTokens.filter(t => t.number < token.number).length + 1;
    const estimatedWaitTime = await calculateEstimatedWaitTime(code, position);
    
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
