import { render, screen, fireEvent } from '@testing-library/react';
import OrderPage from '@/app/order/page';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe('OrderPage', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('상품명 입력 필드가 렌더링되어야 한다', () => {
    render(<OrderPage />);
    expect(screen.getByLabelText(/상품명/i)).toBeInTheDocument();
  });

  it('가격 입력 필드가 렌더링되어야 한다', () => {
    render(<OrderPage />);
    expect(screen.getByLabelText(/가격/i)).toBeInTheDocument();
  });

  it('결제하기 버튼이 렌더링되어야 한다', () => {
    render(<OrderPage />);
    expect(screen.getByRole('button', { name: /결제하기/i })).toBeInTheDocument();
  });

  it('상품명과 가격 입력 후 결제하기 버튼 클릭 시 결제 페이지로 이동해야 한다', () => {
    render(<OrderPage />);

    const productNameInput = screen.getByLabelText(/상품명/i);
    const priceInput = screen.getByLabelText(/가격/i);
    const submitButton = screen.getByRole('button', { name: /결제하기/i });

    fireEvent.change(productNameInput, { target: { value: 'TestProduct' } });
    fireEvent.change(priceInput, { target: { value: '10000' } });
    fireEvent.click(submitButton);

    expect(mockPush).toHaveBeenCalledWith(
      '/checkout?orderName=TestProduct&amount=10000'
    );
  });

  it('상품명이 비어있으면 결제 페이지로 이동하지 않아야 한다', () => {
    render(<OrderPage />);

    const priceInput = screen.getByLabelText(/가격/i);
    const submitButton = screen.getByRole('button', { name: /결제하기/i });

    fireEvent.change(priceInput, { target: { value: '10000' } });
    fireEvent.click(submitButton);

    expect(mockPush).not.toHaveBeenCalled();
  });

  it('가격이 0 이하이면 결제 페이지로 이동하지 않아야 한다', () => {
    render(<OrderPage />);

    const productNameInput = screen.getByLabelText(/상품명/i);
    const priceInput = screen.getByLabelText(/가격/i);
    const submitButton = screen.getByRole('button', { name: /결제하기/i });

    fireEvent.change(productNameInput, { target: { value: '테스트 상품' } });
    fireEvent.change(priceInput, { target: { value: '0' } });
    fireEvent.click(submitButton);

    expect(mockPush).not.toHaveBeenCalled();
  });
});
