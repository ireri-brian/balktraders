import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { addComma, generateOAuthURL, getCurrencyDisplayCode, getDecimalPlaces } from '@/components/shared';
import { DBOT_TABS } from '@/constants/bot-contents';
import { useApiBase } from '@/hooks/useApiBase';
import { useMarketingBalance } from '@/hooks/useMarketingBalance';
import { useStore } from '@/hooks/useStore';
import { isDemoAccount } from '@/utils/account-helpers';
import { getMarketingTradingAccount } from '@/utils/marketing-balance';
import type { TAccount } from '@/types/api-types';
import './home-overview.scss';

type THomeOverviewProps = {
    handleTabChange: (tab: number) => void;
};

type TFeature = {
    title: string;
    description: string;
    tab: number;
    icon: 'manual' | 'builder' | 'analyzer' | 'circles' | 'bots' | 'scanner';
};

const FEATURES: TFeature[] = [
    {
        title: 'Manual Trader',
        description: 'Place trades with a clear, hands-on trading workspace.',
        tab: DBOT_TABS.MANUAL_TRADER,
        icon: 'manual',
    },
    {
        title: 'Bot Builder',
        description: 'Create a strategy with blocks, or pick up where you left off.',
        tab: DBOT_TABS.BOT_BUILDER,
        icon: 'builder',
    },
    {
        title: 'Market Analyzer',
        description: 'Explore market movement and compare live symbols.',
        tab: DBOT_TABS.SIGNAL_ZONE,
        icon: 'analyzer',
    },
    {
        title: 'D-Circles',
        description: 'Discover community strategies and trading ideas.',
        tab: DBOT_TABS.D_CIRCLES,
        icon: 'circles',
    },
    {
        title: 'Free Bots',
        description: 'Browse ready-to-use bots and experiment with a strategy.',
        tab: DBOT_TABS.FREE_BOTS,
        icon: 'bots',
    },
    {
        title: 'Scanner',
        description: 'Scan available markets and find setups to explore.',
        tab: DBOT_TABS.SCANNER,
        icon: 'scanner',
    },
];

const FeatureIcon = ({ name }: { name: TFeature['icon'] }) => {
    switch (name) {
        case 'manual':
            return (
                <>
                    <path d='M4 17.5 9 12l3.5 3 7.5-8' />
                    <path d='M15 7h5v5' />
                </>
            );
        case 'builder':
            return (
                <>
                    <rect x='4' y='4' width='7' height='7' rx='2' />
                    <rect x='13' y='13' width='7' height='7' rx='2' />
                    <path d='M15 4v5M12.5 6.5H18' />
                </>
            );
        case 'analyzer':
            return (
                <>
                    <circle cx='10.5' cy='10.5' r='6.5' />
                    <path d='m16 16 4 4M7.5 12l2-2 2 1 2.5-3' />
                </>
            );
        case 'circles':
            return (
                <>
                    <circle cx='12' cy='12' r='8.5' />
                    <circle cx='12' cy='12' r='4.5' />
                    <circle cx='12' cy='12' r='1' />
                </>
            );
        case 'bots':
            return (
                <>
                    <path d='M8 5.5h8a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3Z' />
                    <path d='M12 2.5v3M9 10h.01M15 10h.01M9 15h6M3 11v4M21 11v4' />
                </>
            );
        case 'scanner':
            return (
                <>
                    <path d='M4 18V6M4 18h16M7 14l3-4 3 2 5-6' />
                    <path d='M15 6h3v3' />
                </>
            );
    }
};

const HomeOverview = observer(({ handleTabChange }: THomeOverviewProps) => {
    const { accountList, activeLoginid } = useApiBase();
    const { client } = useStore();
    const { isMarketingActive, marketingCRLoginid, marketingDemoLoginid, marketingBalance } =
        useMarketingBalance(accountList);
    const [balancesVisible, setBalancesVisible] = useState(true);

    const accounts = accountList ?? [];
    const isUnconnectedVisitor = accounts.length === 0 && !activeLoginid;
    const isAccountActive = (account: TAccount) =>
        account.loginid === activeLoginid ||
        (isMarketingActive && account.loginid === marketingCRLoginid && activeLoginid === marketingDemoLoginid);

    const realAccount =
        accounts.find(account => !isDemoAccount(account.loginid) && isAccountActive(account)) ??
        accounts.find(account => !isDemoAccount(account.loginid));
    const demoAccount =
        accounts.find(account => isDemoAccount(account.loginid) && isAccountActive(account)) ??
        accounts.find(account => isDemoAccount(account.loginid));

    const formatBalance = (account: TAccount | undefined, isReal: boolean) => {
        if (!account) return null;
        const amount =
            isReal && isMarketingActive && account.loginid === marketingCRLoginid && marketingBalance !== null
                ? marketingBalance
                : account.balance;
        const decimals = getDecimalPlaces(account.currency);
        const formattedAmount = addComma(Number(amount).toFixed(decimals));
        return {
            amount: formattedAmount,
            currency: getCurrencyDisplayCode(account.currency),
        };
    };

    const handleAccountSelect = (account?: TAccount) => {
        if (!account) return;
        const tradingLoginid = getMarketingTradingAccount(account.loginid);
        localStorage.setItem('active_loginid', tradingLoginid);
        localStorage.setItem('account_type', isDemoAccount(tradingLoginid) ? 'demo' : 'real');
        client?.checkAndRegenerateWebSocket();
    };

    const handleConnect = async () => {
        const oauthUrl = await generateOAuthURL();
        if (oauthUrl) {
            window.location.assign(oauthUrl);
        } else {
            console.error('Unable to generate the account sign-in URL.');
        }
    };

    const handleCreateAccount = async () => {
        try {
            const oauthUrl = await generateOAuthURL('registration');
            if (oauthUrl) {
                window.location.assign(oauthUrl);
            } else {
                console.error('Unable to generate the account sign-up URL.');
            }
        } catch (error) {
            console.error('Unable to start account sign-up:', error);
        }
    };

    const accountCards = [
        {
            type: 'Real account',
            account: realAccount,
            balance: formatBalance(realAccount, true),
            active: realAccount ? isAccountActive(realAccount) : false,
            accent: 'real',
            action: realAccount ? 'Switch to real' : 'Connect account',
        },
        {
            type: 'Demo account',
            account: demoAccount,
            balance: formatBalance(demoAccount, false),
            active: demoAccount ? isAccountActive(demoAccount) : false,
            accent: 'demo',
            action: demoAccount ? 'Switch to demo' : 'Connect account',
        },
    ];

    return (
        <section className='pulse-home' aria-label='Pulse home overview'>
            <div className='pulse-home__hero'>
                <div className='pulse-home__hero-copy'>
                    <span className='pulse-home__eyebrow'>
                        <span className='pulse-home__eyebrow-dot' aria-hidden='true' />
                        YOUR TRADING SPACE
                    </span>
                    <h1>Your trading world, all in one place.</h1>
                    <p>
                        Check your accounts, explore the markets and choose the tools that fit the way you like to
                        trade.
                    </p>
                    <div className='pulse-home__hero-actions'>
                        {isUnconnectedVisitor && (
                            <button
                                type='button'
                                className='pulse-home__button pulse-home__button--primary'
                                onClick={handleCreateAccount}
                            >
                                Create a Deriv account
                                <svg viewBox='0 0 20 20' aria-hidden='true'>
                                    <path d='M4 10h11M10 5l5 5-5 5' />
                                </svg>
                            </button>
                        )}
                        <button
                            type='button'
                            className={`pulse-home__button ${
                                isUnconnectedVisitor ? 'pulse-home__button--quiet' : 'pulse-home__button--primary'
                            }`}
                            onClick={() => handleTabChange(DBOT_TABS.MANUAL_TRADER)}
                        >
                            Open Manual Trader
                            <svg viewBox='0 0 20 20' aria-hidden='true'>
                                <path d='M4 10h11M10 5l5 5-5 5' />
                            </svg>
                        </button>
                        <button
                            type='button'
                            className='pulse-home__button pulse-home__button--quiet'
                            onClick={() =>
                                document.getElementById('pulse-tools')?.scrollIntoView({
                                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                                        ? 'auto'
                                        : 'smooth',
                                })
                            }
                        >
                            Explore tools
                        </button>
                    </div>
                    <div className='pulse-home__hero-note'>
                        <span className='pulse-home__note-mark' aria-hidden='true'>
                            P
                        </span>
                        <span>One workspace for practice, analysis and trading.</span>
                    </div>
                </div>
                <div className='pulse-home__portrait'>
                    <img src='/assets/pulse-trading-phone.png' alt='Hand holding a smartphone showing a trading chart' />
                    <div className='pulse-home__portrait-caption'>
                        <span className='pulse-home__portrait-caption-icon' aria-hidden='true'>
                            <svg viewBox='0 0 24 24'>
                                <path d='M4 17.5 9 12l3.5 3 7.5-8M15 7h5v5' />
                            </svg>
                        </span>
                        <span>
                            <strong>Made for your rhythm</strong>
                            <small>Tools that work together</small>
                        </span>
                    </div>
                    <span className='pulse-home__portrait-stamp' aria-hidden='true'>
                        PULSE
                    </span>
                </div>
            </div>

            <section className='pulse-home__accounts' aria-labelledby='pulse-accounts-heading'>
                <div className='pulse-home__section-heading'>
                    <div>
                        <span className='pulse-home__section-kicker'>YOUR OVERVIEW</span>
                        <h2 id='pulse-accounts-heading'>Accounts at a glance</h2>
                    </div>
                    <button
                        type='button'
                        className='pulse-home__visibility'
                        aria-label={balancesVisible ? 'Hide account balances' : 'Show account balances'}
                        aria-pressed={!balancesVisible}
                        onClick={() => setBalancesVisible(visible => !visible)}
                    >
                        {balancesVisible ? (
                            <svg viewBox='0 0 24 24' aria-hidden='true'>
                                <path d='M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z' />
                                <circle cx='12' cy='12' r='2.5' />
                            </svg>
                        ) : (
                            <svg viewBox='0 0 24 24' aria-hidden='true'>
                                <path d='m3 3 18 18M10.6 6.2A10.7 10.7 0 0 1 12 6c6.2 0 9.5 6 9.5 6a16 16 0 0 1-3.2 3.8M6.2 6.2C3.8 7.8 2.5 12 2.5 12s3.3 6 9.5 6c1.2 0 2.2-.2 3.2-.6' />
                            </svg>
                        )}
                        <span>{balancesVisible ? 'Hide balances' : 'Show balances'}</span>
                    </button>
                </div>
                <div className='pulse-home__account-grid'>
                    {accountCards.map(({ type, account, balance, active, accent, action }) => (
                        <article className={`pulse-home__account-card pulse-home__account-card--${accent}`} key={type}>
                            <div className='pulse-home__account-topline'>
                                <span className='pulse-home__account-icon' aria-hidden='true'>
                                    {accent === 'real' ? (
                                        <svg viewBox='0 0 24 24'>
                                            <path d='M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M3 20h18M12 3 3 8h18L12 3Z' />
                                        </svg>
                                    ) : (
                                        <svg viewBox='0 0 24 24'>
                                            <circle cx='12' cy='12' r='8.5' />
                                            <path d='M12 7v5l3 2' />
                                        </svg>
                                    )}
                                </span>
                                {active && <span className='pulse-home__current-label'>CURRENT</span>}
                            </div>
                            <p className='pulse-home__account-type'>{type}</p>
                            {balance ? (
                                <p className='pulse-home__account-balance'>
                                    <span aria-label={balancesVisible ? undefined : 'Balance hidden'}>
                                        {balancesVisible ? balance.amount : '••••••'}
                                    </span>
                                    <small>{balance.currency}</small>
                                </p>
                            ) : (
                                <p className='pulse-home__account-empty'>Connect an account to see its balance.</p>
                            )}
                            <button
                                type='button'
                                className='pulse-home__account-action'
                                disabled={active}
                                onClick={() => (account ? handleAccountSelect(account) : handleConnect())}
                            >
                                {active ? 'Current account' : action}
                                {!active && (
                                    <svg viewBox='0 0 20 20' aria-hidden='true'>
                                        <path d='M4 10h11M10 5l5 5-5 5' />
                                    </svg>
                                )}
                            </button>
                        </article>
                    ))}
                </div>
                {!accounts.length && (
                    <p className='pulse-home__account-hint'>
                        Sign in to view your real and demo balances. Your account details stay in your Deriv session.
                    </p>
                )}
            </section>

            <section className='pulse-home__tools' id='pulse-tools' aria-labelledby='pulse-tools-heading'>
                <div className='pulse-home__section-heading pulse-home__section-heading--tools'>
                    <div>
                        <span className='pulse-home__section-kicker'>FIND YOUR FLOW</span>
                        <h2 id='pulse-tools-heading'>Explore Pulse</h2>
                    </div>
                    <p>Move between focused tools without losing your place.</p>
                </div>
                <div className='pulse-home__feature-grid'>
                    {FEATURES.map(feature => (
                        <button
                            type='button'
                            className='pulse-home__feature-card'
                            key={feature.title}
                            onClick={() => handleTabChange(feature.tab)}
                        >
                            <span className={`pulse-home__feature-icon pulse-home__feature-icon--${feature.icon}`}>
                                <svg viewBox='0 0 24 24' aria-hidden='true'>
                                    <FeatureIcon name={feature.icon} />
                                </svg>
                            </span>
                            <span className='pulse-home__feature-title'>{feature.title}</span>
                            <span className='pulse-home__feature-description'>{feature.description}</span>
                            <span className='pulse-home__feature-link'>
                                Open tool
                                <svg viewBox='0 0 20 20' aria-hidden='true'>
                                    <path d='M4 10h11M10 5l5 5-5 5' />
                                </svg>
                            </span>
                        </button>
                    ))}
                </div>
            </section>
        </section>
    );
});

export default HomeOverview;
