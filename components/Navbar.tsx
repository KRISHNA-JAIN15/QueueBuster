'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-dark-green rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-lg">Q</span>
            </div>
            <span className="font-black text-xl tracking-tight">QUEUE-BUSTER</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="nav-link">
              Home
            </Link>
            <Link href="/join" className="nav-link">
              Join Queue
            </Link>
            {session ? (
              <>
                <Link href="/admin" className="nav-link">
                  Dashboard
                </Link>
                <Link href="/admin/qr" className="nav-link">
                  QR Code
                </Link>
              </>
            ) : null}
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-4">
            {session ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  {session.user?.businessName}
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="btn-outline text-sm py-2 px-4"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link href="/auth/login" className="nav-link">
                  Sign In
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm py-2 px-4">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
