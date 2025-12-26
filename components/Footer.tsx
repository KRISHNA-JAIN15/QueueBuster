'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-dark-green text-white py-12 mt-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-mint rounded-lg flex items-center justify-center">
                <span className="text-dark-green font-black text-lg">Q</span>
              </div>
              <span className="font-black text-xl tracking-tight">QUEUE-BUSTER</span>
            </div>
            <p className="text-gray-300 max-w-md">
              Eliminate waiting room chaos. Give your customers the freedom to grab
              a coffee while they wait. Real-time queue updates, instant notifications.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold mb-4">Product</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/join" className="text-gray-300 hover:text-mint transition-colors">
                  Join a Queue
                </Link>
              </li>
              <li>
                <Link href="/auth/register" className="text-gray-300 hover:text-mint transition-colors">
                  For Businesses
                </Link>
              </li>
              <li>
                <Link href="/" className="text-gray-300 hover:text-mint transition-colors">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          {/* More Links */}
          <div>
            <h4 className="font-bold mb-4">Company</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-gray-300 hover:text-mint transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/" className="text-gray-300 hover:text-mint transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/" className="text-gray-300 hover:text-mint transition-colors">
                  Privacy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>© 2025 Queue-Buster. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
