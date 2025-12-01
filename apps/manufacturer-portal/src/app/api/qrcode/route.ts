import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import QRCode from 'qrcode';

export async function POST(request: Request) {
  try {
    const { qrId, productName, serialNumber } = await request.json();
    
    if (!qrId) {
      return NextResponse.json(
        { error: 'QR ID is required' },
        { status: 400 }
      );
    }

    const consumerAppUrl = process.env.NEXT_PUBLIC_CONSUMER_APP_URL || 'http://localhost:3001';
    const supabase = createRouteHandlerClient({ cookies });
    
    // Generate QR code as data URL
    const qrDataUrl = await QRCode.toDataURL(
      `${consumerAppUrl}/verify/${qrId}`,
      {
        errorCorrectionLevel: 'M',
        type: 'image/png',
        width: 400,
        margin: 2,
      }
    );

    // Convert data URL to buffer
    const base64Data = qrDataUrl.split(',')[1];
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Upload to Supabase Storage
    const fileName = `${qrId}.png`;
    const { error: uploadError } = await supabase.storage
      .from('qr-codes')
      .upload(fileName, buffer, {
        contentType: 'image/png',
        upsert: true,
      });

    if (uploadError) {
      console.error('Error uploading QR code:', uploadError);
      throw new Error('Failed to upload QR code to storage');
    }

    // Get public URL
    const { data: urlData } = await supabase.storage
      .from('qr-codes')
      .getPublicUrl(fileName);

    // Update QR code record with the URL
    const { error: updateError } = await supabase
      .from('qr_codes')
      .update({ 
        qr_url: urlData.publicUrl,
        updated_at: new Date().toISOString()
      })
      .eq('qr_id', qrId);

    if (updateError) {
      console.error('Error updating QR code with URL:', updateError);
    }
    
    return NextResponse.json({ 
      success: true,
      qrUrl: urlData.publicUrl 
    });
    
  } catch (error) {
    console.error('Error in QR code generation API:', error);
    return NextResponse.json(
      { error: 'Failed to generate QR code', details: error.message },
      { status: 500 }
    );
  }
}