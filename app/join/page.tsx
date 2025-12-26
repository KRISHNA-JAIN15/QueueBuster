'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function JoinQueuePage() {
  const router = useRouter();
  const [queueCode, setQueueCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!queueCode.trim()) {
      setError('Please enter a queue code');
      return;
    }

    router.push(`/queue/${queueCode.toLowerCase().trim()}`);
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-mint-light rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">📱</span>
          </div>
          <h1 className="heading-md mb-2">Join a Queue</h1>
          <p className="text-gray-600">
            Enter the queue code or scan the QR code at the business
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="queueCode" className="block text-sm font-medium mb-2">
                Queue Code
              </label>
              <input
                id="queueCode"
                type="text"
                value={queueCode}
                onChange={(e) => setQueueCode(e.target.value)}
                className="input-field text-center text-xl font-bold tracking-wider uppercase"
                placeholder="DEMO-CLINIC"
                autoComplete="off"
              />
            </div>

            <button type="submit" className="btn-primary w-full">
              Join Queue
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-center text-gray-500 text-sm mb-4">
              Or try our demo queue
            </p>
            <Link
              href="/queue/demo-clinic"
              className="btn-outline w-full text-center block"
            >
              Try Demo Queue
            </Link>
          </div>
        </div>

        <div className="mt-6 card-mint">
          <h3 className="font-bold mb-2">How it works</h3>
          <ol className="space-y-2 text-sm text-gray-700">
            <li className="flex gap-2">
              <span className="font-bold">1.</span>
              Enter the queue code displayed at the business
            </li>
            <li className="flex gap-2">
              <span className="font-bold">2.</span>
              Get your digital token number
            </li>
            <li className="flex gap-2">
              <span className="font-bold">3.</span>
              Watch real-time updates on your phone
            </li>
            <li className="flex gap-2">
              <span className="font-bold">4.</span>
              Return when your number is about to be called
            </li>
          </ol>
        </div>

        <div className="mt-8 text-center">
          <Link href="/" className="text-gray-500 hover:text-dark-green transition-colors">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
