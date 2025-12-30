'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function OrderPage() {
  const router = useRouter();
  const [orderName, setOrderName] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!orderName.trim()) {
      return;
    }

    const price = parseInt(amount, 10);
    if (isNaN(price) || price <= 0) {
      return;
    }

    router.push(`/checkout?orderName=${encodeURIComponent(orderName)}&amount=${price}`);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">주문하기</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="orderName" className="block text-sm font-medium text-gray-700 mb-1">
              상품명
            </label>
            <input
              type="text"
              id="orderName"
              value={orderName}
              onChange={(e) => setOrderName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="상품명을 입력하세요"
            />
          </div>
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
              가격
            </label>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="가격을 입력하세요"
              min="1"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors"
          >
            결제하기
          </button>
        </form>
      </div>
    </main>
  );
}
