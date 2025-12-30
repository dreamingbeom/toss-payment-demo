import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import CheckoutPage from '@/app/checkout/page';

const mockRequestPayment = jest.fn();
const mockSetAmount = jest.fn();
const mockRenderPaymentMethods = jest.fn();
const mockRenderAgreement = jest.fn();

jest.mock('@tosspayments/tosspayments-sdk', () => ({
  loadTossPayments: jest.fn(() =>
    Promise.resolve({
      widgets: jest.fn(() => ({
        setAmount: mockSetAmount,
        renderPaymentMethods: mockRenderPaymentMethods,
        renderAgreement: mockRenderAgreement,
        requestPayment: mockRequestPayment,
      })),
    })
  ),
}));

const mockSearchParams = new Map([
  ['orderName', '테스트상품'],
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

describe('CheckoutPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('주문 정보(상품명, 가격)가 표시되어야 한다', async () => {
    render(<CheckoutPage />);

    await waitFor(() => {
      expect(screen.getByText(/테스트상품/)).toBeInTheDocument();
      expect(screen.getByText(/10,000/)).toBeInTheDocument();
    });
  });

  it('결제 위젯 컨테이너가 렌더링되어야 한다', async () => {
    render(<CheckoutPage />);

    await waitFor(() => {
      expect(document.getElementById('payment-method')).toBeInTheDocument();
      expect(document.getElementById('agreement')).toBeInTheDocument();
    });
  });

  it('결제 버튼이 렌더링되어야 한다', async () => {
    render(<CheckoutPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /결제하기/i })).toBeInTheDocument();
    });
  });

  it('SDK 초기화 함수가 호출되어야 한다', async () => {
    const { loadTossPayments } = require('@tosspayments/tosspayments-sdk');

    render(<CheckoutPage />);

    await waitFor(() => {
      expect(loadTossPayments).toHaveBeenCalled();
    });
  });

  it('결제 버튼 클릭 시 requestPayment가 호출되어야 한다', async () => {
    render(<CheckoutPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /결제하기/i })).not.toBeDisabled();
    });

    const payButton = screen.getByRole('button', { name: /결제하기/i });
    fireEvent.click(payButton);

    await waitFor(() => {
      expect(mockRequestPayment).toHaveBeenCalled();
    });
  });
});
