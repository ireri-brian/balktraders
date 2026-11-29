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

import { getSocketURL, WS_SERVERS } from './config';

describe('Deriv WebSocket fallback URLs', () => {
    const originalEnvironment = process.env.NEXT_PUBLIC_DERIV_ENV;

    afterAll(() => {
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
});
