import { act, render, screen } from '@testing-library/react';
import IndexNavigatorLoader from '../index-navigator-loader';

describe('IndexNavigatorLoader', () => {
    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it('renders the BALKTRADERS loading experience', () => {
        const { container } = render(<IndexNavigatorLoader />);

        expect(screen.getByRole('heading', { name: 'BALKTRADERS' })).toBeInTheDocument();
        expect(screen.getByText('Trade with confidence')).toBeInTheDocument();
        expect(screen.getByText('Deriv trading services')).toBeInTheDocument();
        expect(container.querySelector('.index-navigator-loader__animation')).toHaveAttribute('src', '/fingers.gif');
        expect(container.querySelector('.index-navigator-loader__market')).not.toBeInTheDocument();
        expect(screen.getByRole('progressbar', { name: 'Loading trading workspace' })).toHaveAttribute(
            'aria-valuenow',
            '0'
        );
    });

    it('uses the static logo instead of the animated GIF when reduced motion is preferred', () => {
        const originalMatchMedia = window.matchMedia;
        window.matchMedia = jest.fn().mockReturnValue({
            matches: true,
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
        }) as unknown as typeof window.matchMedia;

        try {
            const { container } = render(<IndexNavigatorLoader />);

            expect(container.querySelector('img[src="/fingers.gif"]')).not.toBeInTheDocument();
            expect(screen.getByRole('img', { name: 'BALKTRADERS logo' })).toHaveAttribute(
                'src',
                '/balktraders-logo.png'
            );
        } finally {
            window.matchMedia = originalMatchMedia;
        }
    });

    it('marks the loader for its exit transition when startup is complete', () => {
        const { container } = render(<IndexNavigatorLoader isInitializing={false} isExiting />);

        expect(container.querySelector('.index-navigator-loader')).toHaveClass('index-navigator-loader--exiting');
        expect(container.querySelector('.index-navigator-loader')).toHaveAttribute('aria-busy', 'false');
    });

    it('updates progress and completes the loading sequence', () => {
        jest.useFakeTimers();
        render(<IndexNavigatorLoader />);

        act(() => {
            jest.advanceTimersByTime(1200);
        });
        expect(screen.getByRole('progressbar', { name: 'Loading trading workspace' })).toHaveAttribute(
            'aria-valuenow',
            '30'
        );

        act(() => {
            jest.advanceTimersByTime(2800);
        });
        expect(screen.getByText('WORKSPACE READY')).toBeInTheDocument();
        expect(screen.getByRole('progressbar', { name: 'Loading trading workspace' })).toHaveAttribute(
            'aria-valuenow',
            '100'
        );
    });
});
