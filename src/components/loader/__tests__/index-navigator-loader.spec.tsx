import { act, render, screen } from '@testing-library/react';
import IndexNavigatorLoader from '../index-navigator-loader';

describe('IndexNavigatorLoader', () => {
    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it('renders the BALKTRADERS loading experience', () => {
        const { container } = render(<IndexNavigatorLoader />);

        expect(screen.getByText('BALKTRADERS')).toBeInTheDocument();
        expect(screen.getByText('Trade with confidence')).toBeInTheDocument();
        expect(screen.getByText('Deriv trading services')).toBeInTheDocument();
        expect(container.querySelector('.index-navigator-loader__market')).not.toBeInTheDocument();
        expect(screen.getByRole('progressbar', { name: 'Loading trading workspace' })).toHaveAttribute(
            'aria-valuenow',
            '0'
        );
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
