jest.mock('@/external/deriv-core', () => ({
    buildAuthorizationUrl: jest.fn(),
    buildSignUpUrl: jest.fn(),
    getAuthInfo: jest.fn(() => null),
    parseLandingParams: jest.fn(),
    parseReferralLink: jest.fn(),
    refreshAccessToken: jest.fn(),
    resolveReferralViaProxy: jest.fn(),
    storeAuthInfo: jest.fn(),
}));

jest.mock('@/services/derivws-accounts.service', () => ({
    DerivWSAccountsService: {
        getAuthenticatedWebSocketURL: jest.fn(),
    },
}));

import { getSocketURL, isProduction, WS_SERVERS } from './config';

describe('Deriv WebSocket fallback URLs', () => {
    const originalEnvironment = process.env.NEXT_PUBLIC_DERIV_ENV;
    const originalLocation = window.location;

    const setHostname = (hostname: string) => {
        Object.defineProperty(window, 'location', {
            configurable: true,
            value: { ...originalLocation, hostname },
        });
    };

    afterEach(() => {
        Object.defineProperty(window, 'location', { configurable: true, value: originalLocation });
        if (originalEnvironment === undefined) {
            delete process.env.NEXT_PUBLIC_DERIV_ENV;
        } else {
            process.env.NEXT_PUBLIC_DERIV_ENV = originalEnvironment;
        }
    });

    it.each([
        ['production', WS_SERVERS.PRODUCTION],
        ['preview', WS_SERVERS.STAGING],
    ])('uses a secure WebSocket URL for the %s environment', async (environment, expectedUrl) => {
        process.env.NEXT_PUBLIC_DERIV_ENV = environment;

        await expect(getSocketURL()).resolves.toBe(expectedUrl);
        expect(new URL(expectedUrl).protocol).toBe('wss:');
    });

    it('uses production for a custom public host when the environment is blank', async () => {
        process.env.NEXT_PUBLIC_DERIV_ENV = '';
        setHostname('beta.balktraders.site');

        expect(isProduction()).toBe(true);
        await expect(getSocketURL()).resolves.toBe(WS_SERVERS.PRODUCTION);
    });

    it('keeps localhost on staging when the environment is blank', () => {
        process.env.NEXT_PUBLIC_DERIV_ENV = '';
        setHostname('localhost');

        expect(isProduction()).toBe(false);
    });

    it('keeps explicitly staged hosts on staging when the environment is blank', () => {
        process.env.NEXT_PUBLIC_DERIV_ENV = '';
        setHostname('staging.balktraders.site');

        expect(isProduction()).toBe(false);
    });

    it('uses staging for the legacy staging environment value', async () => {
        process.env.NEXT_PUBLIC_DERIV_ENV = 'staging';
        setHostname('beta.balktraders.site');

        expect(isProduction()).toBe(false);
        await expect(getSocketURL()).resolves.toBe(WS_SERVERS.STAGING);
    });
});
