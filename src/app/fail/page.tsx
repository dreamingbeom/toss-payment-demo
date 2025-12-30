'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function FailContent() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get('code') || '알 수 없는 오류';
  const errorMessage = searchParams.get('message') || '결제 중 오류가 발생했습니다.';

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md text-center">
        <div className="text-red-500 text-6xl mb-4">✗</div>
        <h1 className="text-2xl font-bold mb-4">결제 실패</h1>
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <p className="text-sm text-red-600 font-medium">에러 코드: {errorCode}</p>
          <p className="text-sm text-red-600 mt-1">{errorMessage}</p>
        </div>
        <Link
          href="/order"
          className="inline-block bg-blue-500 text-white py-2 px-6 rounded-md hover:bg-blue-600 transition-colors"
        >
          다시 시도
        </Link>
      </div>
    </main>
  );
}

export default function FailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">로딩중...</div>}>
      <FailContent />
    </Suspense>
  );
}
