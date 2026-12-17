import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DBOT_TABS } from '@/constants/bot-contents';
import { generateOAuthURL } from '@/components/shared';
import HomeOverview from '../home-overview';

const mockAccounts = [
    { loginid: 'CR123', currency: 'USD', balance: 100, is_virtual: 0 },
    { loginid: 'VRTC456', currency: 'USD', balance: 9992.15, is_virtual: 1 },
];
const mockCheckAndRegenerateWebSocket = jest.fn();
const mockGenerateOAuthURL = generateOAuthURL as jest.Mock;
const mockUseApiBase = jest.fn(() => ({ accountList: mockAccounts, activeLoginid: 'CR123' }));

jest.mock('@/hooks/useApiBase', () => ({
    useApiBase: () => mockUseApiBase(),
}));

jest.mock('@/hooks/useStore', () => ({
    useStore: () => ({
        client: { checkAndRegenerateWebSocket: mockCheckAndRegenerateWebSocket },
    }),
}));

jest.mock('@/hooks/useMarketingBalance', () => ({
    useMarketingBalance: () => ({
        isMarketingActive: false,
        marketingCRLoginid: null,
        marketingDemoLoginid: null,
        marketingBalance: null,
    }),
}));

jest.mock('@/components/shared', () => ({
    addComma: (value: string) => value,
    generateOAuthURL: jest.fn(),
    getCurrencyDisplayCode: (currency: string) => currency,
    getDecimalPlaces: () => 2,
}));

jest.mock('@/utils/account-helpers', () => ({
    isDemoAccount: (loginid: string) => loginid.startsWith('VRTC'),
}));

jest.mock('@/utils/marketing-balance', () => ({
    getMarketingTradingAccount: (loginid: string) => loginid,
}));

describe('HomeOverview', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockGenerateOAuthURL.mockReset();
        window.localStorage.clear();
        mockUseApiBase.mockReturnValue({ accountList: mockAccounts, activeLoginid: 'CR123' });
    });

    it('shows real and demo balances and lets the user hide them', () => {
        render(<HomeOverview handleTabChange={jest.fn()} />);

        expect(screen.getByText('100.00')).toBeInTheDocument();
        expect(screen.getByText('9992.15')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Hide account balances' }));

        expect(screen.getAllByText('••••••')).toHaveLength(2);
        expect(screen.getByRole('button', { name: 'Show account balances' })).toBeInTheDocument();
    });

    it('switches the account and refreshes the trading connection', () => {
        render(<HomeOverview handleTabChange={jest.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Switch to demo' }));

        expect(window.localStorage.getItem('active_loginid')).toBe('VRTC456');
        expect(window.localStorage.getItem('account_type')).toBe('demo');
        expect(mockCheckAndRegenerateWebSocket).toHaveBeenCalledTimes(1);
    });

    it('opens the Manual Trader from the hero action', () => {
        const handleTabChange = jest.fn();
        render(<HomeOverview handleTabChange={handleTabChange} />);

        fireEvent.click(screen.getByRole('button', { name: 'Open Manual Trader' }));

        expect(handleTabChange).toHaveBeenCalledWith(DBOT_TABS.MANUAL_TRADER);
    });

    it('starts referral-aware registration for a visitor without an account', async () => {
        mockUseApiBase.mockReturnValue({ accountList: [], activeLoginid: '' });
        mockGenerateOAuthURL.mockResolvedValue('');
        const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        render(<HomeOverview handleTabChange={jest.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Create a Deriv account' }));

        await waitFor(() => expect(mockGenerateOAuthURL).toHaveBeenCalledWith('registration'));
        errorSpy.mockRestore();
    });
});
