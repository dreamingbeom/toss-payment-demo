/**
 * @jest-environment node
 */

import { POST } from '@/app/api/confirm/route';
import { NextRequest } from 'next/server';

global.fetch = jest.fn();

describe('POST /api/confirm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('paymentKey가 누락되면 400 에러를 반환해야 한다', async () => {
    const request = new NextRequest('http://localhost:3000/api/confirm', {
      method: 'POST',
      body: JSON.stringify({ orderId: 'ORDER_123', amount: 10000 }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toContain('paymentKey');
  });

  it('orderId가 누락되면 400 에러를 반환해야 한다', async () => {
    const request = new NextRequest('http://localhost:3000/api/confirm', {
      method: 'POST',
      body: JSON.stringify({ paymentKey: 'key_123', amount: 10000 }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toContain('orderId');
  });

  it('amount가 누락되면 400 에러를 반환해야 한다', async () => {
    const request = new NextRequest('http://localhost:3000/api/confirm', {
      method: 'POST',
      body: JSON.stringify({ paymentKey: 'key_123', orderId: 'ORDER_123' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toContain('amount');
  });

  it('Toss API 호출 성공 시 200 응답을 반환해야 한다', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          orderId: 'ORDER_123',
          totalAmount: 10000,
          status: 'DONE',
        }),
    });

    const request = new NextRequest('http://localhost:3000/api/confirm', {
      method: 'POST',
      body: JSON.stringify({
        paymentKey: 'key_123',
        orderId: 'ORDER_123',
        amount: 10000,
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.orderId).toBe('ORDER_123');
    expect(data.totalAmount).toBe(10000);
  });

  it('Toss API 호출 실패 시 에러 응답을 전달해야 한다', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: () =>
        Promise.resolve({
          code: 'INVALID_PAYMENT_KEY',
          message: '유효하지 않은 결제 키입니다.',
        }),
    });

    const request = new NextRequest('http://localhost:3000/api/confirm', {
      method: 'POST',
      body: JSON.stringify({
        paymentKey: 'invalid_key',
        orderId: 'ORDER_123',
        amount: 10000,
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.message).toBe('유효하지 않은 결제 키입니다.');
  });
});
