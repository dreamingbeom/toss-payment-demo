'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { loadTossPayments, TossPaymentsWidgets } from '@tosspayments/tosspayments-sdk';

const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || 'test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm';

function generateOrderId(): string {
  return `ORDER_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const orderName = searchParams.get('orderName') || '';
  const amount = parseInt(searchParams.get('amount') || '0', 10);

  const [widgets, setWidgets] = useState<TossPaymentsWidgets | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function initializeWidgets() {
      try {
        const tossPayments = await loadTossPayments(clientKey);
        const customerKey = `CUSTOMER_${Date.now()}`;
        const widgetsInstance = tossPayments.widgets({ customerKey });
        setWidgets(widgetsInstance);
      } catch (error) {
        console.error('Failed to initialize Toss Payments:', error);
      }
    }

    initializeWidgets();
  }, []);

  useEffect(() => {
    async function renderWidgets() {
      if (!widgets || amount <= 0) return;

      try {
        await widgets.setAmount({ currency: 'KRW', value: amount });

        await Promise.all([
          widgets.renderPaymentMethods({
            selector: '#payment-method',
            variantKey: 'DEFAULT',
          }),
          widgets.renderAgreement({
            selector: '#agreement',
            variantKey: 'AGREEMENT',
          }),
        ]);

        setReady(true);
      } catch (error) {
        console.error('Failed to render widgets:', error);
      }
    }

    renderWidgets();
  }, [widgets, amount]);

  const handlePayment = async () => {
    if (!widgets) return;

    try {
      await widgets.requestPayment({
        orderId: generateOrderId(),
        orderName: orderName,
        successUrl: `${window.location.origin}/success`,
        failUrl: `${window.location.origin}/fail`,
      });
    } catch (error) {
      console.error('Payment failed:', error);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-4">
          <h1 className="text-2xl font-bold mb-4">결제하기</h1>
          <div className="border-b pb-4 mb-4">
            <h2 className="text-lg font-semibold">주문 정보</h2>
            <p className="text-gray-600 mt-2">상품명: {orderName}</p>
            <p className="text-gray-600">결제 금액: {amount.toLocaleString()}원</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-4">
          <div id="payment-method" />
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-4">
          <div id="agreement" />
        </div>

        <button
          onClick={handlePayment}
          disabled={!ready}
          className={`w-full py-3 rounded-lg text-white font-semibold transition-colors ${
            ready
              ? 'bg-blue-500 hover:bg-blue-600'
              : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          결제하기
        </button>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">로딩중...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
