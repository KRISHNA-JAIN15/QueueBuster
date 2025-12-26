import { NextResponse } from 'next/server';
import { 
  updateTokenStatus, 
  getNextWaitingToken, 
  getServingToken,
  getTokens,
  setQueueStatus,
  resetQueue,
  calculateEstimatedWaitTime,
  getWaitingTokens
} from '@/lib/queue';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  
  try {
    const body = await request.json();
    const { action, tokenId } = body;
    
    let result;
    
    switch (action) {
      case 'next': {
        // Complete current serving token first
        const currentServing = getServingToken(code);
        if (currentServing) {
          updateTokenStatus(code, currentServing.id, 'completed', {
            completedAt: new Date(),
          });
        }
        
        // Get next waiting token
        const nextToken = getNextWaitingToken(code);
        if (nextToken) {
          result = updateTokenStatus(code, nextToken.id, 'serving', {
            servedAt: new Date(),
          });
        } else {
          result = null;
        }
        break;
      }
      
      case 'no-show': {
        if (!tokenId) {
          return NextResponse.json(
            { success: false, error: 'Token ID required for no-show' },
            { status: 400 }
          );
        }
        result = updateTokenStatus(code, tokenId, 'no-show');
        break;
      }
      
      case 'complete': {
        const currentServing = getServingToken(code);
        if (currentServing) {
          result = updateTokenStatus(code, currentServing.id, 'completed', {
            completedAt: new Date(),
          });
        } else {
          result = null;
        }
        break;
      }
      
      case 'open': {
        setQueueStatus(code, true);
        result = { isOpen: true };
        break;
      }
      
      case 'close': {
        setQueueStatus(code, false);
        result = { isOpen: false };
        break;
      }
      
      case 'reset': {
        resetQueue(code);
        result = { reset: true };
        break;
      }
      
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
    
    // Get updated queue data
    const tokens = getTokens(code);
    const servingToken = getServingToken(code);
    const waitingTokens = getWaitingTokens(code);
    
    // Calculate estimated wait times for all waiting tokens
    const tokensWithWaitTime = tokens.map(token => {
      if (token.status === 'waiting') {
        const position = waitingTokens.filter(t => t.number < token.number).length + 1;
        return {
          ...token,
          estimatedWaitTime: calculateEstimatedWaitTime(code, position),
        };
      }
      return token;
    });
    
    return NextResponse.json({
      success: true,
      data: {
        result,
        tokens: tokensWithWaitTime,
        currentServing: servingToken?.number || null,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to update queue' },
      { status: 500 }
    );
  }
}
