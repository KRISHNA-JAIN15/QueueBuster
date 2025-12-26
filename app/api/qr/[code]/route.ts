import { NextResponse } from 'next/server';
import QRCode from 'qrcode';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  
  try {
    // Get the base URL from the request
    const url = new URL(request.url);
    const baseUrl = `${url.protocol}//${url.host}`;
    const queueUrl = `${baseUrl}/queue/${code}`;
    
    // Generate QR code as data URL
    const qrCodeDataUrl = await QRCode.toDataURL(queueUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#0A4D3C',
        light: '#FFFFFF',
      },
    });
    
    return NextResponse.json({
      success: true,
      data: {
        qrCode: qrCodeDataUrl,
        url: queueUrl,
        code,
      },
    });
  } catch (error) {
    console.error('QR generation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate QR code' },
      { status: 500 }
    );
  }
}
