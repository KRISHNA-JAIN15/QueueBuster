'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/components/providers/SocketProvider';
import Link from 'next/link';
import { Token } from '@/types';

interface QueueData {
  tokens: Token[];
  currentServing: number | null;
  stats: {
    totalServed: number;
    totalWaiting: number;
    averageWaitTime: number;
    noShowCount: number;
  };
  isOpen: boolean;
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { socket, isConnected, joinQueue, leaveQueue } = useSocket();

  const [queueData, setQueueData] = useState<QueueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const queueCode = session?.user?.queueCode || 'demo-clinic';

  const fetchQueueData = useCallback(async () => {
    try {
      const response = await fetch(`/api/queue/${queueCode}`);
      const data = await response.json();
      if (data.success) {
        setQueueData(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch queue data:', err);
    } finally {
      setLoading(false);
    }
  }, [queueCode]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    if (status === 'authenticated') {
      fetchQueueData();

      if (isConnected) {
        joinQueue(queueCode);
      }
    }

    return () => {
      if (isConnected) {
        leaveQueue(queueCode);
      }
    };
  }, [status, router, queueCode, isConnected, joinQueue, leaveQueue, fetchQueueData]);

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

  // Poll for updates
  useEffect(() => {
    const interval = setInterval(fetchQueueData, 3000);
    return () => clearInterval(interval);
  }, [fetchQueueData]);

  const handleAction = async (action: string, tokenId?: string) => {
    setActionLoading(action);
    try {
      const response = await fetch(`/api/queue/${queueCode}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, tokenId }),
      });

      const data = await response.json();
      if (data.success) {
        // Emit socket event for real-time update
        if (socket) {
          socket.emit('admin-action', {
            queueCode,
            action,
            payload: data.data,
          });
        }
        fetchQueueData();
      }
    } catch (err) {
      console.error('Action failed:', err);
    } finally {
      setActionLoading(null);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-dark-green rounded-full animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const waitingTokens = queueData?.tokens.filter(t => t.status === 'waiting') || [];
  const servingToken = queueData?.tokens.find(t => t.status === 'serving');
  const recentTokens = queueData?.tokens
    .filter(t => t.status === 'completed' || t.status === 'no-show')
    .slice(-5)
    .reverse() || [];

  return (
    <div className="min-h-screen bg-cream py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="heading-md mb-1">Admin Dashboard</h1>
            <p className="text-gray-600">
              {session?.user?.businessName || 'Demo Clinic'} • Queue: {queueCode}
            </p>
          </div>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <span
              className={`text-sm px-3 py-1 rounded-full ${
                isConnected
                  ? 'bg-green-100 text-green-700'
                  : 'bg-yellow-100 text-yellow-700'
              }`}
            >
              {isConnected ? '● Connected' : '○ Connecting...'}
            </span>
            <Link href="/admin/qr" className="btn-outline text-sm py-2 px-4">
              View QR Code
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card text-center">
            <p className="text-gray-500 text-sm mb-1">Waiting</p>
            <p className="text-3xl font-black text-dark-green">
              {queueData?.stats.totalWaiting || 0}
            </p>
          </div>
          <div className="card text-center">
            <p className="text-gray-500 text-sm mb-1">Served Today</p>
            <p className="text-3xl font-black text-dark-green">
              {queueData?.stats.totalServed || 0}
            </p>
          </div>
          <div className="card text-center">
            <p className="text-gray-500 text-sm mb-1">Avg Wait Time</p>
            <p className="text-3xl font-black text-dark-green">
              {queueData?.stats.averageWaitTime || 0}
              <span className="text-base font-normal">m</span>
            </p>
          </div>
          <div className="card text-center">
            <p className="text-gray-500 text-sm mb-1">No-Shows</p>
            <p className="text-3xl font-black text-red-500">
              {queueData?.stats.noShowCount || 0}
            </p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Currently Serving */}
          <div className="card-dark">
            <h2 className="text-mint text-sm uppercase tracking-wide mb-2">
              Now Serving
            </h2>
            <div className="text-center py-6">
              <div className="token-display text-white mb-4">
                {servingToken
                  ? String(servingToken.number).padStart(2, '0')
                  : '--'}
              </div>
              {servingToken && servingToken.customerName && (
                <p className="text-gray-300 mb-4">{servingToken.customerName}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => handleAction('next')}
                disabled={actionLoading === 'next' || waitingTokens.length === 0}
                className="w-full bg-mint text-dark-green font-bold py-4 rounded-xl transition-all hover:bg-mint-light disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actionLoading === 'next' ? 'Processing...' : '→ Next Customer'}
              </button>

              {servingToken && (
                <>
                  <button
                    onClick={() => handleAction('complete')}
                    disabled={actionLoading === 'complete'}
                    className="w-full bg-white/20 text-white font-bold py-3 rounded-xl transition-all hover:bg-white/30 disabled:opacity-50"
                  >
                    {actionLoading === 'complete' ? 'Processing...' : '✓ Complete Service'}
                  </button>
                  <button
                    onClick={() => handleAction('no-show', servingToken.id)}
                    disabled={actionLoading === 'no-show'}
                    className="w-full bg-red-500/20 text-red-300 font-bold py-3 rounded-xl transition-all hover:bg-red-500/30 disabled:opacity-50"
                  >
                    {actionLoading === 'no-show' ? 'Processing...' : '✗ Mark No-Show'}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Queue Control */}
          <div className="card">
            <h2 className="heading-sm mb-4">Queue Control</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-cream rounded-xl">
                <div>
                  <p className="font-semibold">Queue Status</p>
                  <p className="text-sm text-gray-500">
                    {queueData?.isOpen ? 'Accepting new customers' : 'Queue is closed'}
                  </p>
                </div>
                <button
                  onClick={() => handleAction(queueData?.isOpen ? 'close' : 'open')}
                  className={`px-4 py-2 rounded-full font-semibold transition-all ${
                    queueData?.isOpen
                      ? 'bg-red-100 text-red-600 hover:bg-red-200'
                      : 'bg-green-100 text-green-600 hover:bg-green-200'
                  }`}
                >
                  {queueData?.isOpen ? 'Close Queue' : 'Open Queue'}
                </button>
              </div>

              <button
                onClick={() => {
                  if (confirm('Are you sure you want to reset the queue? This will clear all tokens.')) {
                    handleAction('reset');
                  }
                }}
                className="w-full btn-outline text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
              >
                Reset Queue
              </button>
            </div>
          </div>
        </div>

        {/* Waiting Queue */}
        <div className="mt-8">
          <h2 className="heading-sm mb-4">Waiting Queue ({waitingTokens.length})</h2>
          {waitingTokens.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-4xl mb-4">🎉</p>
              <p className="text-gray-600">No one is waiting. Great job!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {waitingTokens
                .sort((a, b) => a.number - b.number)
                .map((token, index) => (
                  <div
                    key={token.id}
                    className="card flex items-center justify-between"
                  >
                    <div>
                      <p className="text-2xl font-black text-dark-green">
                        {String(token.number).padStart(2, '0')}
                      </p>
                      {token.customerName && (
                        <p className="text-sm text-gray-500">{token.customerName}</p>
                      )}
                      <p className="text-xs text-gray-400">
                        Position #{index + 1}
                      </p>
                    </div>
                    <button
                      onClick={() => handleAction('no-show', token.id)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium"
                    >
                      No-show
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        {recentTokens.length > 0 && (
          <div className="mt-8">
            <h2 className="heading-sm mb-4">Recent Activity</h2>
            <div className="card">
              <div className="divide-y divide-gray-100">
                {recentTokens.map((token) => (
                  <div
                    key={token.id}
                    className="flex items-center justify-between py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl font-bold text-gray-400">
                        {String(token.number).padStart(2, '0')}
                      </span>
                      {token.customerName && (
                        <span className="text-gray-600">{token.customerName}</span>
                      )}
                    </div>
                    <span
                      className={`text-sm px-2 py-1 rounded-full ${
                        token.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {token.status === 'completed' ? '✓ Served' : '✗ No-show'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
