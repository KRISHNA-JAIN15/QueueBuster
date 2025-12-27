# Queue-Buster 🎫

A digital token system for small clinics, salons, and businesses. Eliminate crowded waiting rooms by giving customers the freedom to wait anywhere!

![Queue-Buster](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Socket.io](https://img.shields.io/badge/Socket.io-4-purple)

<img width="1919" height="913" alt="Screenshot 2025-12-27 115148" src="https://github.com/user-attachments/assets/2a656ebc-04bd-4c35-9a52-21f46a653657" />

## Features

### Customer View
- 📱 **Scan QR Code** - Get a digital token instantly
- ⏰ **Real-time Updates** - See estimated wait time and current serving number
- 🔔 **Live Notifications** - Know when it's your turn via WebSocket
- ☕ **Freedom to Wait** - Leave and return when your number is near

### Admin Dashboard
- ✅ **Next Customer** - Call the next person in queue
- ❌ **Mark No-Show** - Handle customers who don't respond
- 📊 **Queue Stats** - Track served, waiting, and average wait times
- 🔒 **Open/Close Queue** - Control when customers can join
- 📄 **QR Code Generator** - Print or download for your entrance

### Technical Features
- ⚡ **WebSocket Real-time** - Instant updates via Socket.io
- 🧮 **Smart Wait Time** - Algorithm based on last 3 customer service times
- 🔐 **Authentication** - NextAuth.js with credentials provider
- 🎨 **Beautiful UI** - CODA-inspired design with cream, green, and mint colors

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd queuebuster

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local
# Edit .env.local with your settings

# Run development server
npm run dev
```

### Environment Variables

Create a `.env.local` file:

```env
NEXTAUTH_SECRET=your-super-secret-key-change-in-production
NEXTAUTH_URL=http://localhost:3000
```

### Running the App

```bash
# Standard Next.js dev server (with polling fallback for real-time)
npm run dev

# With full WebSocket support (custom server)
npm run dev:socket
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### For Customers
1. Go to `/join` or scan QR code at the business
2. Enter the queue code or use the demo queue
3. Get your token number
4. Watch real-time updates for your turn

### For Business Owners
1. Register at `/auth/register` with your business name
2. Access the dashboard at `/admin`
3. Print your QR code from `/admin/qr`
4. Click "Next Customer" to serve people

### Demo Mode
- Visit `/queue/demo-clinic` to try the customer experience
- Visit `/admin` without logging in to see the admin dashboard with demo queue

## Project Structure

```
queuebuster/
├── app/
│   ├── admin/           # Admin dashboard & QR code pages
│   ├── api/             # API routes (auth, queue, QR)
│   ├── auth/            # Login & Register pages
│   ├── join/            # Join queue page
│   ├── queue/[code]/    # Customer queue view
│   ├── globals.css      # Global styles (CODA theme)
│   ├── layout.tsx       # Root layout with providers
│   └── page.tsx         # Landing page
├── components/
│   ├── providers/       # Auth & Socket providers
│   ├── Navbar.tsx       # Navigation component
│   ├── Footer.tsx       # Footer component
│   └── TokenCard.tsx    # Token display component
├── lib/
│   ├── queue.ts         # Queue management logic
│   ├── socket.ts        # Socket.io utilities
│   └── store.ts         # Zustand state store
├── types/
│   └── index.ts         # TypeScript types
└── server.ts            # Custom server for WebSocket
```

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Real-time**: Socket.io
- **Authentication**: NextAuth.js
- **State Management**: Zustand
- **QR Code**: qrcode library

## Color Palette (CODA-inspired)

- **Cream**: `#F5F0E8` - Background
- **Dark Green**: `#0A4D3C` - Primary
- **Mint**: `#7EEFC3` - Accent
- **Black**: `#1A1A1A` - Text

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/queue/[code]` | Get queue data |
| POST | `/api/queue/[code]` | Generate new token |
| POST | `/api/queue/[code]/action` | Admin actions (next, no-show, etc.) |
| GET | `/api/qr/[code]` | Generate QR code |
| POST | `/api/auth/[...nextauth]` | Authentication |

## Estimated Wait Time Algorithm

The wait time is calculated based on the average service time of the last 3 completed customers:

```typescript
estimatedWait = position * averageServiceTime
```

If no historical data exists, a default of 5 minutes per customer is used.

## License

MIT License - Feel free to use for your business!

## Contributing

Pull requests are welcome. For major changes, please open an issue first.
