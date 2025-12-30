'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface PaymentResult {
  success: boolean;
  message?: string;
  orderId?: string;
  amount?: number;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const paymentKey = searchParams.get('paymentKey');
  const orderId = searchParams.get('orderId');
  const amount = searchParams.get('amount');

  const [result, setResult] = useState<PaymentResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function confirmPayment() {
      if (!paymentKey || !orderId || !amount) {
        setResult({ success: false, message: '결제 정보가 올바르지 않습니다.' });
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentKey,
            orderId,
            amount: parseInt(amount, 10),
          }),
        });

        const data = await response.json();

        if (response.ok) {
          setResult({
            success: true,
            orderId: data.orderId,
            amount: data.totalAmount,
          });
        } else {
          setResult({ success: false, message: data.message || '결제 승인 실패' });
        }
      } catch (error) {
        setResult({ success: false, message: '결제 승인 중 오류가 발생했습니다.' });
      } finally {
        setLoading(false);
      }
    }

    confirmPayment();
  }, [paymentKey, orderId, amount]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">결제 승인 중...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md text-center">
        {result?.success ? (
          <>
            <div className="text-green-500 text-6xl mb-4">✓</div>
            <h1 className="text-2xl font-bold mb-4">결제 완료</h1>
            <p className="text-gray-600 mb-2">주문번호: {result.orderId}</p>
            <p className="text-gray-600 mb-6">
              결제금액: {result.amount?.toLocaleString()}원
            </p>
            <Link
              href="/order"
              className="inline-block bg-blue-500 text-white py-2 px-6 rounded-md hover:bg-blue-600 transition-colors"
            >
              홈으로 돌아가기
            </Link>
          </>
        ) : (
          <>
            <div className="text-red-500 text-6xl mb-4">✗</div>
            <h1 className="text-2xl font-bold mb-4">결제 실패</h1>
            <p className="text-gray-600 mb-6">{result?.message}</p>
            <Link
              href="/order"
              className="inline-block bg-blue-500 text-white py-2 px-6 rounded-md hover:bg-blue-600 transition-colors"
            >
              다시 시도하기
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">로딩중...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
