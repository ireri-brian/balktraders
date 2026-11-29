import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { useStore } from '@/hooks/useStore';
import { useDevice } from '@deriv-com/ui';
import MenuContent from '../menu-content';

jest.mock('@/hooks/useStore', () => ({ useStore: jest.fn() }));
jest.mock('@deriv-com/translations', () => ({
    useTranslations: () => ({ localize: (text: string) => text }),
}));
jest.mock('@deriv/quill-icons/Legacy', () => {
    const React = require('react');
    const Icon = () => React.createElement('span');
    return { LegacyChevronRight1pxIcon: Icon, LegacyLogout1pxIcon: Icon };
});
jest.mock('@deriv-com/ui', () => {
    const React = require('react');
    return {
        MenuItem: ({ as, children, className }: { as?: 'a' | 'button'; children?: ReactNode; className?: string }) =>
            React.createElement(as || 'button', { className }, children),
        Text: ({ size, children }: { size: 'sm' | 'md'; children?: ReactNode }) =>
            React.createElement('span', { className: `derivs-text__size--${size}` }, children),
        useDevice: jest.fn(() => ({ isDesktop: false })),
    };
});

describe('MenuContent Component', () => {
    const mockOnLogout = jest.fn();

    beforeEach(() => {
        (useStore as jest.Mock).mockReturnValue({ client: { is_logged_in: true } });
        (useDevice as jest.Mock).mockReturnValue({ isDesktop: false });
        mockOnLogout.mockClear();
    });

    it('renders the logout action without a theme toggle', () => {
        render(<MenuContent onLogout={mockOnLogout} />);
        expect(screen.queryByText(/Dark theme/)).not.toBeInTheDocument();
        expect(screen.getByText(/Log out/)).toBeInTheDocument();
    });

    it('adjusts text size for mobile devices', () => {
        render(<MenuContent onLogout={mockOnLogout} />);
        const text = screen.getByText(/Log out/);
        expect(text).toHaveClass('derivs-text__size--md');
    });

    it('adjusts text size for desktop devices', () => {
        (useDevice as jest.Mock).mockReturnValue({ isDesktop: true });
        render(<MenuContent onLogout={mockOnLogout} />);
        const text = screen.getByText(/Log out/);
        expect(text).toHaveClass('derivs-text__size--sm');
    });

    it('does not render theme toggle', () => {
        render(<MenuContent onLogout={mockOnLogout} />);
        expect(screen.queryByText(/Dark theme/)).not.toBeInTheDocument();
        expect(screen.getByText(/Log out/)).toBeInTheDocument();
    });

    it('does not render logout button when user is not logged in', () => {
        (useStore as jest.Mock).mockReturnValue({ client: { is_logged_in: false } });
        render(<MenuContent />);
        expect(screen.queryByText(/Dark theme/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Log out/)).not.toBeInTheDocument();
    });
});
