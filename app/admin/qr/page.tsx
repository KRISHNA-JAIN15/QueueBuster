'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function QRCodePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [qrData, setQrData] = useState<{ qrCode: string; url: string; code: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef<HTMLDivElement>(null);

  const queueCode = session?.user?.queueCode || 'demo-clinic';

  const fetchQRCode = useCallback(async () => {
    try {
      const response = await fetch(`/api/qr/${queueCode}`);
      const data = await response.json();
      if (data.success) {
        setQrData(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch QR code:', err);
    } finally {
      setLoading(false);
    }
  }, [queueCode]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    if (status === 'authenticated' || queueCode === 'demo-clinic') {
      fetchQRCode();
    }
  }, [status, router, queueCode, fetchQRCode]);

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Queue QR Code - ${session?.user?.businessName || 'Demo Clinic'}</title>
          <style>
            body {
              font-family: 'Inter', system-ui, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              padding: 40px;
              background: #F5F0E8;
            }
            .container {
              background: white;
              padding: 60px;
              border-radius: 24px;
              text-align: center;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .logo {
              font-size: 32px;
              font-weight: 900;
              color: #0A4D3C;
              margin-bottom: 20px;
            }
            h1 {
              font-size: 28px;
              font-weight: 800;
              color: #1A1A1A;
              margin: 0 0 10px 0;
            }
            .subtitle {
              color: #6B7280;
              font-size: 18px;
              margin-bottom: 30px;
            }
            img {
              width: 300px;
              height: 300px;
              margin: 20px 0;
            }
            .instructions {
              font-size: 24px;
              font-weight: 700;
              color: #0A4D3C;
              margin-top: 20px;
            }
            .code {
              font-size: 16px;
              color: #6B7280;
              margin-top: 15px;
            }
            .steps {
              margin-top: 30px;
              text-align: left;
              padding: 20px;
              background: #F5F0E8;
              border-radius: 12px;
            }
            .step {
              display: flex;
              align-items: center;
              gap: 15px;
              margin: 15px 0;
              font-size: 16px;
            }
            .step-num {
              background: #0A4D3C;
              color: white;
              width: 30px;
              height: 30px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">QUEUE-BUSTER</div>
            <h1>${session?.user?.businessName || 'Demo Clinic'}</h1>
            <p class="subtitle">Digital Queue System</p>
            <img src="${qrData?.qrCode}" alt="QR Code" />
            <p class="instructions">SCAN TO JOIN QUEUE</p>
            <p class="code">Or visit: ${qrData?.url}</p>
            <div class="steps">
              <div class="step">
                <span class="step-num">1</span>
                <span>Scan QR code with your phone camera</span>
              </div>
              <div class="step">
                <span class="step-num">2</span>
                <span>Get your digital token number</span>
              </div>
              <div class="step">
                <span class="step-num">3</span>
                <span>Wait anywhere - we'll update you in real-time!</span>
              </div>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleDownload = () => {
    if (!qrData?.qrCode) return;

    const link = document.createElement('a');
    link.download = `queuebuster-${queueCode}-qr.png`;
    link.href = qrData.qrCode;
    link.click();
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-dark-green rounded-full animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Generating QR Code...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="heading-md mb-1">Your Queue QR Code</h1>
            <p className="text-gray-600">Print and display at your entrance</p>
          </div>
          <Link href="/admin" className="btn-outline text-sm py-2 px-4">
            ← Dashboard
          </Link>
        </div>

        {/* QR Code Display */}
        <div ref={printRef} className="card text-center">
          <div className="mb-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-10 h-10 bg-dark-green rounded-lg flex items-center justify-center">
                <span className="text-white font-black text-lg">Q</span>
              </div>
              <span className="font-black text-xl">QUEUE-BUSTER</span>
            </div>
            <h2 className="heading-sm text-gray-800">
              {session?.user?.businessName || 'Demo Clinic'}
            </h2>
          </div>

          {qrData?.qrCode && (
            <div className="bg-white p-6 rounded-2xl inline-block mb-6 border-4 border-dark-green">
              <Image
                src={qrData.qrCode}
                alt="Queue QR Code"
                width={250}
                height={250}
                className="mx-auto"
              />
            </div>
          )}

          <p className="heading-sm text-dark-green mb-2">SCAN TO JOIN QUEUE</p>
          <p className="text-gray-500 text-sm">
            Queue Code: <span className="font-mono font-bold">{queueCode}</span>
          </p>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="card-mint inline-block">
              <div className="flex items-start gap-3 text-left">
                <span className="text-2xl">📱</span>
                <div>
                  <p className="font-semibold text-dark-green">How to use</p>
                  <p className="text-sm text-gray-700">
                    Customers scan with phone camera → Get token → See real-time updates
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <button
            onClick={handlePrint}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            <span>🖨️</span> Print QR Code
          </button>
          <button
            onClick={handleDownload}
            className="btn-outline flex-1 flex items-center justify-center gap-2"
          >
            <span>⬇️</span> Download Image
          </button>
        </div>

        {/* Instructions */}
        <div className="card mt-8">
          <h3 className="heading-sm mb-4">Tips for Best Results</h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-mint rounded-full flex items-center justify-center shrink-0 text-sm">✓</span>
              <span>Print on A4 or larger paper for better visibility</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-mint rounded-full flex items-center justify-center shrink-0 text-sm">✓</span>
              <span>Place at eye level near your entrance</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-mint rounded-full flex items-center justify-center shrink-0 text-sm">✓</span>
              <span>Ensure good lighting for easy scanning</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-mint rounded-full flex items-center justify-center shrink-0 text-sm">✓</span>
              <span>Consider laminating to protect from damage</span>
            </li>
          </ul>
        </div>

        {/* Share Link */}
        <div className="card mt-6">
          <h3 className="heading-sm mb-4">Direct Link</h3>
          <p className="text-sm text-gray-600 mb-3">
            Share this link with customers who can&apos;t scan the QR code:
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={qrData?.url || ''}
              readOnly
              aria-label="Queue URL"
              className="input-field text-sm flex-1"
            />
            <button
              onClick={() => {
                navigator.clipboard.writeText(qrData?.url || '');
                alert('Link copied to clipboard!');
              }}
              className="btn-secondary text-sm px-4"
            >
              Copy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
