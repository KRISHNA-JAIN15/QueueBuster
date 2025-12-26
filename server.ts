import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('Internal Server Error');
    }
  });

  const io = new SocketIOServer(httpServer, {
    path: '/api/socketio',
    addTrailingSlash: false,
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // Store io instance globally for use in API routes
  (global as typeof globalThis & { io: SocketIOServer }).io = io;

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

    socket.on('admin-action', (data: { queueCode: string; action: string; payload?: unknown }) => {
      console.log('Admin action:', data);
      // Broadcast to all clients in the queue
      io.to(data.queueCode).emit('queue-update', {
        action: data.action,
        payload: data.payload,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
    console.log('> Socket.IO server running');
  });
});
