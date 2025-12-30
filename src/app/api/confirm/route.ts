import { NextRequest, NextResponse } from 'next/server';

const secretKey = process.env.TOSS_SECRET_KEY || 'test_sk_zXLkKEypNArWmo50nX3lmeaxYG5R';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paymentKey, orderId, amount } = body;

    // Validate required fields
    const missingFields: string[] = [];
    if (!paymentKey) missingFields.push('paymentKey');
    if (!orderId) missingFields.push('orderId');
    if (amount === undefined || amount === null) missingFields.push('amount');

    if (missingFields.length > 0) {
      return NextResponse.json(
        { message: `필수 파라미터가 누락되었습니다: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    // Encode secret key for Basic Auth
    const encryptedSecretKey = Buffer.from(`${secretKey}:`).toString('base64');

    // Call Toss Payments API
    const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${encryptedSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { code: data.code, message: data.message },
        { status: 400 }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error('Payment confirmation error:', error);
    return NextResponse.json(
      { message: '결제 승인 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
