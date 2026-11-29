import { render, screen } from '@testing-library/react';
import { LogoMark } from '../LogoMark';

describe('LogoMark', () => {
    const originalAppBuild = process.env.NEXT_PUBLIC_APP_BUILD;

    afterEach(() => {
        process.env.NEXT_PUBLIC_APP_BUILD = originalAppBuild;
    });

    it('renders the resolved app name', () => {
        render(<LogoMark />);
        expect(screen.getByRole('img', { name: 'BALKTRADERS logo' })).toHaveAttribute('src', '/balktraders-logo.png');
        expect(screen.getByText('BALKTRADERS')).toBeInTheDocument();
        expect(screen.getByText('Trade with confidence')).toBeInTheDocument();
    });

    it('uses the BALKTRADERS logo in preview builds', () => {
        process.env.NEXT_PUBLIC_APP_BUILD = 'true';
        render(<LogoMark />);
        expect(screen.getByRole('img', { name: 'BALKTRADERS logo' })).toHaveAttribute('src', '/balktraders-logo.png');
    });
});
