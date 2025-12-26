'use client';

interface TokenCardProps {
  tokenNumber: number;
  status: 'waiting' | 'serving' | 'completed' | 'no-show';
  estimatedWaitTime?: number;
  position?: number;
  isYourToken?: boolean;
}

export default function TokenCard({
  tokenNumber,
  status,
  estimatedWaitTime,
  position,
  isYourToken = false,
}: TokenCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'serving':
        return 'bg-mint-light border-mint';
      case 'waiting':
        return 'bg-white border-gray-200';
      case 'completed':
        return 'bg-gray-100 border-gray-300';
      case 'no-show':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-white border-gray-200';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'serving':
        return 'Now Serving';
      case 'waiting':
        return 'Waiting';
      case 'completed':
        return 'Completed';
      case 'no-show':
        return 'No Show';
      default:
        return status;
    }
  };

  return (
    <div
      className={`${getStatusColor()} border-2 rounded-2xl p-6 transition-all duration-300 ${
        isYourToken ? 'ring-4 ring-mint ring-opacity-50 scale-105' : ''
      } ${status === 'serving' ? 'animate-pulse-slow' : ''}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span
            className={`status-dot ${
              status === 'serving' ? 'active' : status === 'waiting' ? 'waiting' : 'completed'
            }`}
          />
          <span className="text-sm font-semibold uppercase tracking-wide text-gray-600">
            {getStatusText()}
          </span>
        </div>
        {isYourToken && (
          <span className="bg-dark-green text-white text-xs font-bold px-3 py-1 rounded-full">
            YOUR TOKEN
          </span>
        )}
      </div>

      <div className="text-center">
        <span className={`${isYourToken ? 'token-display' : 'token-display-small'} text-dark-green`}>
          {String(tokenNumber).padStart(2, '0')}
        </span>
      </div>

      {status === 'waiting' && estimatedWaitTime !== undefined && (
        <div className="mt-4 text-center">
          <p className="text-gray-500 text-sm">Estimated wait</p>
          <p className="font-bold text-lg text-dark-green">
            ~{estimatedWaitTime} min
          </p>
          {position && (
            <p className="text-gray-400 text-sm mt-1">
              Position #{position} in queue
            </p>
          )}
        </div>
      )}

      {status === 'serving' && (
        <div className="mt-4 text-center">
          <p className="font-bold text-lg text-dark-green animate-bounce-soft">
            🎉 It&apos;s your turn!
          </p>
        </div>
      )}
    </div>
  );
}
