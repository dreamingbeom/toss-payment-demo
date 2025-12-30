import { render, screen, waitFor } from '@testing-library/react';
import SuccessPage from '@/app/success/page';

const mockSearchParams = new Map([
  ['paymentKey', 'test_payment_key_123'],
  ['orderId', 'ORDER_123456'],
  ['amount', '10000'],
]);

jest.mock('next/navigation', () => ({
  useSearchParams: () => ({
    get: (key: string) => mockSearchParams.get(key),
  }),
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

global.fetch = jest.fn();

describe('SuccessPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('결제 승인 API를 호출해야 한다', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    render(<SuccessPage />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentKey: 'test_payment_key_123',
          orderId: 'ORDER_123456',
          amount: 10000,
        }),
      });
    });
  });

  it('결제 승인 성공 시 완료 메시지를 표시해야 한다', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    render(<SuccessPage />);

    await waitFor(() => {
      expect(screen.getByText(/결제 완료/i)).toBeInTheDocument();
    });
  });

  it('결제 승인 실패 시 에러 메시지를 표시해야 한다', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ message: '결제 승인 실패' }),
    });

    render(<SuccessPage />);

    await waitFor(() => {
      expect(screen.getByText(/결제 승인 실패/i)).toBeInTheDocument();
    });
  });
});
