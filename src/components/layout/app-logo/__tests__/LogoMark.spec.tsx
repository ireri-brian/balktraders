import { render, screen } from '@testing-library/react';
import { LogoMark } from '../LogoMark';

describe('LogoMark', () => {
    const originalAppBuild = process.env.NEXT_PUBLIC_APP_BUILD;

    afterEach(() => {
        process.env.NEXT_PUBLIC_APP_BUILD = originalAppBuild;
    });

    it('renders the resolved app name', () => {
        render(<LogoMark />);
        expect(screen.getByText('BALKTRADERS')).toBeInTheDocument();
        expect(screen.getByText('Trade with confidence')).toBeInTheDocument();
        expect(screen.getByText('B')).toBeInTheDocument();
    });

    it('does not load a legacy logo image', () => {
        process.env.NEXT_PUBLIC_APP_BUILD = 'true';
        render(<LogoMark />);
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
        expect(screen.getByText('B')).toBeInTheDocument();
    });
});
