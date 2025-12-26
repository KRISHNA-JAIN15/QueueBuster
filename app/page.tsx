'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="bg-cream min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center mb-16">
            <h1 className="heading-xl mb-6">
              <span className="inline-flex items-center gap-3">
                SKIP <span className="text-dark-green">⏱</span> THE
              </span>
              <br />
              <span className="inline-flex items-center gap-3">
                <span className="text-dark-green">📱</span> WAIT
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Digital queue management for clinics, salons, and businesses.
              Give your customers freedom while they wait.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/join" className="btn-primary text-lg px-8 py-4">
                Join a Queue
              </Link>
              <Link href="/auth/register" className="btn-outline text-lg px-8 py-4">
                For Businesses
              </Link>
            </div>
          </div>
        </div>

        {/* Green gradient section */}
        <div className="green-gradient-bg py-20 mt-10">
          <div className="relative z-10 max-w-7xl mx-auto px-6">
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <span className="bg-dark-green text-white px-6 py-3 rounded-full font-semibold flex items-center gap-2">
                🏥 Clinics
              </span>
              <span className="bg-white/20 text-white px-6 py-3 rounded-full font-semibold flex items-center gap-2">
                💇 Salons
              </span>
              <span className="bg-white/20 text-white px-6 py-3 rounded-full font-semibold flex items-center gap-2">
                🏛️ Government
              </span>
              <span className="bg-white/20 text-white px-6 py-3 rounded-full font-semibold flex items-center gap-2">
                🍽️ Restaurants
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <p className="text-mint uppercase tracking-widest text-sm mb-4">
                  YOUR QUEUE, DIGITIZED.
                </p>
                <h2 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
                  NO MORE CROWDED
                  <br />
                  <span className="inline-flex items-center gap-2">
                    ⏳ WAITING ROOMS
                  </span>
                </h2>
              </div>
              <div className="card-mint">
                <div className="text-6xl mb-4">😊</div>
                <p className="text-dark-green font-medium mb-4">
                  Let customers grab a coffee, run errands, or relax while they wait.
                  Real-time updates keep them informed.
                </p>
                <Link href="/auth/register" className="btn-primary">
                  Learn More
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="heading-lg mb-4">HOW IT WORKS</h2>
            <p className="text-gray-600 text-lg">Three simple steps to eliminate waiting room chaos</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="card text-center">
              <div className="w-16 h-16 bg-mint-light rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">📱</span>
              </div>
              <h3 className="heading-sm mb-3">Scan QR Code</h3>
              <p className="text-gray-600">
                Customers scan the QR code at your business entrance with their phone camera.
              </p>
            </div>

            {/* Step 2 */}
            <div className="card text-center">
              <div className="w-16 h-16 bg-mint-light rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">🎫</span>
              </div>
              <h3 className="heading-sm mb-3">Get Digital Token</h3>
              <p className="text-gray-600">
                Instantly receive a token number and see estimated wait time on their phone.
              </p>
            </div>

            {/* Step 3 */}
            <div className="card text-center">
              <div className="w-16 h-16 bg-mint-light rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">☕</span>
              </div>
              <h3 className="heading-sm mb-3">Wait Anywhere</h3>
              <p className="text-gray-600">
                Leave and return when notified. Real-time updates show current serving number.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-cream-light">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="heading-lg mb-6">
                REAL-TIME
                <br />
                <span className="text-dark-green">UPDATES</span>
              </h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 bg-mint rounded-full flex items-center justify-center shrink-0 mt-1">✓</span>
                  <span className="text-lg">Instant WebSocket notifications when it&apos;s your turn</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 bg-mint rounded-full flex items-center justify-center shrink-0 mt-1">✓</span>
                  <span className="text-lg">Smart wait time calculation based on recent customers</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 bg-mint rounded-full flex items-center justify-center shrink-0 mt-1">✓</span>
                  <span className="text-lg">No app download required - works in any browser</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 bg-mint rounded-full flex items-center justify-center shrink-0 mt-1">✓</span>
                  <span className="text-lg">Mark no-shows and manage queue efficiently</span>
                </li>
              </ul>
            </div>
            <div className="card-dark">
              <div className="text-center">
                <p className="text-mint text-sm uppercase tracking-wide mb-2">Now Serving</p>
                <div className="token-display text-white mb-4">07</div>
                <p className="text-gray-300">Your token: <span className="text-mint font-bold">12</span></p>
                <p className="text-gray-300 mt-2">Estimated wait: <span className="text-mint font-bold">~15 min</span></p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="heading-lg mb-6">
            READY TO BUST
            <br />
            <span className="text-dark-green">YOUR QUEUES?</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Start for free. Set up your digital queue in minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register" className="btn-secondary text-lg px-8 py-4">
              Get Started Free
            </Link>
            <Link href="/queue/demo-clinic" className="btn-outline text-lg px-8 py-4">
              Try Demo Queue
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
