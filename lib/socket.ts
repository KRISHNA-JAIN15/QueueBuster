import { Server as NetServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { NextApiResponse } from 'next';

export type NextApiResponseServerIO = NextApiResponse & {
  socket: {
    server: NetServer & {
      io: SocketIOServer;
    };
  };
};

let io: SocketIOServer | null = null;

export function getIO(): SocketIOServer | null {
  return io;
}

export function initSocketIO(server: NetServer): SocketIOServer {
  if (!io) {
    io = new SocketIOServer(server, {
      path: '/api/socketio',
      addTrailingSlash: false,
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      socket.on('join-queue', (queueCode: string) => {
        socket.join(queueCode);
        console.log(`Socket ${socket.id} joined queue ${queueCode}`);
      });

      socket.on('leave-queue', (queueCode: string) => {
        socket.leave(queueCode);
        console.log(`Socket ${socket.id} left queue ${queueCode}`);
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });
  }

  return io;
}

export function emitQueueUpdate(queueCode: string, data: unknown) {
  if (io) {
    io.to(queueCode).emit('queue-update', data);
  }
}

export function emitNewToken(queueCode: string, token: unknown) {
  if (io) {
    io.to(queueCode).emit('new-token', token);
  }
}

export function emitNextCustomer(queueCode: string, data: unknown) {
  if (io) {
    io.to(queueCode).emit('next-customer', data);
  }
}
