import { render, screen } from '@testing-library/react';
import FailPage from '@/app/fail/page';

const mockSearchParams = new Map([
  ['code', 'PAY_PROCESS_CANCELED'],
  ['message', '사용자가 결제를 취소했습니다.'],
]);

jest.mock('next/navigation', () => ({
  useSearchParams: () => ({
    get: (key: string) => mockSearchParams.get(key),
  }),
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

describe('FailPage', () => {
  it('에러 코드가 표시되어야 한다', () => {
    render(<FailPage />);
    expect(screen.getByText(/PAY_PROCESS_CANCELED/)).toBeInTheDocument();
  });

  it('에러 메시지가 표시되어야 한다', () => {
    render(<FailPage />);
    expect(screen.getByText(/사용자가 결제를 취소했습니다/)).toBeInTheDocument();
  });

  it('다시 시도 버튼이 있어야 한다', () => {
    render(<FailPage />);
    expect(screen.getByRole('link', { name: /다시 시도/i })).toBeInTheDocument();
  });
});
