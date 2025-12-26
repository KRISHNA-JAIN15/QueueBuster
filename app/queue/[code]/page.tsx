'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useSocket } from '@/components/providers/SocketProvider';
import TokenCard from '@/components/TokenCard';
import Link from 'next/link';
import { Token } from '@/types';

interface QueueData {
  tokens: Token[];
  currentServing: number | null;
  stats: {
    totalServed: number;
    totalWaiting: number;
    averageWaitTime: number;
  };
  isOpen: boolean;
}

export default function QueuePage() {
  const params = useParams();
  const queueCode = params.code as string;
  const { socket, isConnected, joinQueue, leaveQueue } = useSocket();

  const [queueData, setQueueData] = useState<QueueData | null>(null);
  const [myToken, setMyToken] = useState<Token | null>(null);
  const [myPosition, setMyPosition] = useState<number | null>(null);
  const [estimatedWait, setEstimatedWait] = useState<number | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  const fetchQueueData = useCallback(async () => {
    try {
      const response = await fetch(`/api/queue/${queueCode}`);
      const data = await response.json();
      if (data.success) {
        setQueueData(data.data);

        // Update position if we have a token
        if (myToken) {
          const waitingTokens = data.data.tokens.filter(
            (t: Token) => t.status === 'waiting'
          );
          const position = waitingTokens.findIndex(
            (t: Token) => t.id === myToken.id
          );
          if (position !== -1) {
            setMyPosition(position + 1);
            // Calculate estimated wait time
            const avgTime = data.data.stats.averageWaitTime || 5;
            setEstimatedWait((position + 1) * avgTime);
          }

          // Check if our token is now being served
          const updatedToken = data.data.tokens.find(
            (t: Token) => t.id === myToken.id
          );
          if (updatedToken) {
            setMyToken(updatedToken);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch queue data:', err);
    } finally {
      setLoading(false);
    }
  }, [queueCode, myToken]);

  useEffect(() => {
    fetchQueueData();

    // Join socket room
    if (isConnected) {
      joinQueue(queueCode);
    }

    return () => {
      if (isConnected) {
        leaveQueue(queueCode);
      }
    };
  }, [queueCode, isConnected, joinQueue, leaveQueue, fetchQueueData]);

  useEffect(() => {
    if (socket) {
      socket.on('queue-update', () => {
        fetchQueueData();
      });

      return () => {
        socket.off('queue-update');
      };
    }
  }, [socket, fetchQueueData]);

  // Poll for updates as fallback
  useEffect(() => {
    const interval = setInterval(fetchQueueData, 5000);
    return () => clearInterval(interval);
  }, [fetchQueueData]);

  const handleJoinQueue = async () => {
    if (!queueData?.isOpen) {
      setError('This queue is currently closed');
      return;
    }

    setJoining(true);
    setError('');

    try {
      const response = await fetch(`/api/queue/${queueCode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName: customerName || undefined }),
      });

      const data = await response.json();

      if (data.success) {
        setMyToken(data.data.token);
        setMyPosition(data.data.position);
        setEstimatedWait(data.data.estimatedWaitTime);

        // Emit socket event for real-time update
        if (socket) {
          socket.emit('admin-action', {
            queueCode,
            action: 'new-token',
            payload: data.data.token,
          });
        }

        fetchQueueData();
      } else {
        setError(data.error || 'Failed to join queue');
      }
    } catch {
      setError('Failed to join queue. Please try again.');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-dark-green rounded-full animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Loading queue...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-8 px-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span
              className={`status-dot ${
                queueData?.isOpen ? 'active' : 'completed'
              }`}
            />
            <span className="text-sm font-medium text-gray-600 uppercase tracking-wide">
              {queueData?.isOpen ? 'Queue Open' : 'Queue Closed'}
            </span>
          </div>
          <h1 className="heading-md mb-1">
            {queueCode.replace(/-/g, ' ').toUpperCase()}
          </h1>
          <p className="text-gray-500 text-sm">Queue Code: {queueCode}</p>
        </div>

        {/* Connection Status */}
        <div className="flex justify-center mb-6">
          <span
            className={`text-xs px-3 py-1 rounded-full ${
              isConnected
                ? 'bg-green-100 text-green-700'
                : 'bg-yellow-100 text-yellow-700'
            }`}
          >
            {isConnected ? '● Live Updates Active' : '○ Connecting...'}
          </span>
        </div>

        {/* Currently Serving Display */}
        <div className="card-dark mb-6 text-center">
          <p className="text-mint text-sm uppercase tracking-wide mb-1">
            Now Serving
          </p>
          <div className="token-display text-white">
            {queueData?.currentServing
              ? String(queueData.currentServing).padStart(2, '0')
              : '--'}
          </div>
        </div>

        {/* User's Token or Join Form */}
        {myToken ? (
          <div className="animate-slide-up">
            <TokenCard
              tokenNumber={myToken.number}
              status={myToken.status}
              estimatedWaitTime={estimatedWait || undefined}
              position={myPosition || undefined}
              isYourToken
            />

            {myToken.status === 'serving' && (
              <div className="mt-6 card bg-green-50 border-2 border-green-200 text-center">
                <p className="text-2xl mb-2">🎉</p>
                <h3 className="font-bold text-green-800 text-lg">
                  It&apos;s Your Turn!
                </h3>
                <p className="text-green-700">
                  Please proceed to the counter now
                </p>
              </div>
            )}

            {myToken.status === 'completed' && (
              <div className="mt-6 card text-center">
                <p className="text-2xl mb-2">✅</p>
                <h3 className="font-bold text-gray-800 text-lg">
                  Service Completed
                </h3>
                <p className="text-gray-600">Thank you for visiting!</p>
                <button
                  onClick={() => setMyToken(null)}
                  className="btn-outline mt-4"
                >
                  Get New Token
                </button>
              </div>
            )}

            {myToken.status === 'no-show' && (
              <div className="mt-6 card bg-red-50 border-2 border-red-200 text-center">
                <p className="text-2xl mb-2">❌</p>
                <h3 className="font-bold text-red-800 text-lg">Marked No-Show</h3>
                <p className="text-red-700">
                  You were called but didn&apos;t respond
                </p>
                <button
                  onClick={() => setMyToken(null)}
                  className="btn-outline mt-4"
                >
                  Get New Token
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="card">
            <h2 className="heading-sm mb-4 text-center">Get Your Token</h2>
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm mb-4">
                {error}
              </div>
            )}

            <div className="mb-4">
              <label
                htmlFor="customerName"
                className="block text-sm font-medium mb-2"
              >
                Your Name (optional)
              </label>
              <input
                id="customerName"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="input-field"
                placeholder="John"
              />
            </div>

            <button
              onClick={handleJoinQueue}
              disabled={joining || !queueData?.isOpen}
              className="btn-secondary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {joining
                ? 'Getting Token...'
                : !queueData?.isOpen
                ? 'Queue Closed'
                : 'Get My Token'}
            </button>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between text-sm text-gray-600">
                <span>People waiting:</span>
                <span className="font-bold">{queueData?.stats.totalWaiting || 0}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mt-2">
                <span>Avg. wait time:</span>
                <span className="font-bold">
                  ~{queueData?.stats.averageWaitTime || 5} min
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Queue List */}
        {myToken && (
          <div className="mt-8">
            <h3 className="heading-sm mb-4">Queue Status</h3>
            <div className="space-y-3">
              {queueData?.tokens
                .filter((t) => t.status === 'waiting' || t.status === 'serving')
                .sort((a, b) => a.number - b.number)
                .slice(0, 5)
                .map((token) => (
                  <div
                    key={token.id}
                    className={`flex items-center justify-between p-4 rounded-xl ${
                      token.id === myToken?.id
                        ? 'bg-mint-light border-2 border-mint'
                        : token.status === 'serving'
                        ? 'bg-green-50 border-2 border-green-200'
                        : 'bg-white border border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-2xl font-black ${
                          token.status === 'serving'
                            ? 'text-green-600'
                            : 'text-dark-green'
                        }`}
                      >
                        {String(token.number).padStart(2, '0')}
                      </span>
                      {token.id === myToken?.id && (
                        <span className="text-xs bg-dark-green text-white px-2 py-1 rounded-full">
                          YOU
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        token.status === 'serving'
                          ? 'text-green-600'
                          : 'text-gray-500'
                      }`}
                    >
                      {token.status === 'serving' ? '🔔 Now Serving' : 'Waiting'}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Back Link */}
        <div className="mt-8 text-center">
          <Link
            href="/join"
            className="text-gray-500 hover:text-dark-green transition-colors"
          >
            ← Join Different Queue
          </Link>
        </div>
      </div>
    </div>
  );
}
