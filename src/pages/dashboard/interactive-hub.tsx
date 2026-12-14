import React, { useMemo, useState } from 'react';
import classNames from 'classnames';
import {
    Activity,
    ArrowUpRight,
    Bot,
    CandlestickChart,
    Copy,
    Cpu,
    GraduationCap,
    Layers,
    Radar,
    Sparkles,
    Target,
    TrendingUp,
    Zap,
} from 'lucide-react';
import { DBOT_TABS } from '@/constants/bot-contents';
import { localize } from '@deriv-com/translations';
import './interactive-hub.scss';

type TInteractiveHubProps = {
    handleTabChange: (active_number: number) => void;
};

type TCategoryId = 'all' | 'trading' | 'automation' | 'signals' | 'analytics';

type TFeatureItem = {
    id: string;
    title: string;
    description: string;
    badge: string;
    category: Exclude<TCategoryId, 'all'>;
    tab: number;
    icon: React.ReactNode;
    accent: 'red' | 'blue' | 'emerald' | 'amber';
};

type TMarketGroup = {
    id: string;
    name: string;
    tagline: string;
    availability: string;
    instruments: string[];
    contracts: string[];
    ctaLabel: string;
    ctaTab: number;
};

const InteractiveHub = ({ handleTabChange }: TInteractiveHubProps) => {
    const [activeCategory, setActiveCategory] = useState<TCategoryId>('all');
    const [activeMarket, setActiveMarket] = useState<string>('synthetics');

    const categories: { id: TCategoryId; label: string }[] = [
        { id: 'all', label: localize('All Tools') },
        { id: 'trading', label: localize('Trading') },
        { id: 'automation', label: localize('Automation') },
        { id: 'signals', label: localize('Signals & Scanners') },
        { id: 'analytics', label: localize('Charts & Learn') },
    ];

    const features: TFeatureItem[] = useMemo(
        () => [
            {
                id: 'manual-trader',
                title: localize('Manual Trader'),
                description: localize(
                    'Full-screen mobile & desktop trading for Over/Under, Even/Odd, Matches/Differs, Rise/Fall & Multipliers.'
                ),
                badge: localize('Full Screen'),
                category: 'trading',
                tab: DBOT_TABS.MANUAL_TRADER,
                icon: <TrendingUp size={20} />,
                accent: 'red',
            },
            {
                id: 'bot-builder',
                title: localize('Bot Builder'),
                description: localize(
                    'Visual drag-and-drop strategy builder powered by Deriv blocks. Automate rules with zero code.'
                ),
                badge: localize('No-Code'),
                category: 'automation',
                tab: DBOT_TABS.BOT_BUILDER,
                icon: <Bot size={20} />,
                accent: 'blue',
            },
            {
                id: 'free-bots',
                title: localize('Free Bots'),
                description: localize(
                    'Ready-to-run strategies curated for Volatility indices, digit contracts, and risk-managed entries.'
                ),
                badge: localize('Popular'),
                category: 'automation',
                tab: DBOT_TABS.FREE_BOTS,
                icon: <Cpu size={20} />,
                accent: 'emerald',
            },
            {
                id: 'd-circles',
                title: localize('D-Circles'),
                description: localize(
                    'Live digit frequency rings and streak visualization to time Over/Under and Even/Odd entries.'
                ),
                badge: localize('Live Digits'),
                category: 'signals',
                tab: DBOT_TABS.D_CIRCLES,
                icon: <Target size={20} />,
                accent: 'amber',
            },
            {
                id: 'bulk-trader',
                title: localize('Bulk Trader'),
                description: localize(
                    'Execute multiple contracts rapidly with configurable stakes and instant batch controls.'
                ),
                badge: localize('Fast Exec'),
                category: 'trading',
                tab: DBOT_TABS.BULK_TRADER,
                icon: <Zap size={20} />,
                accent: 'red',
            },
            {
                id: 'signal-zone',
                title: localize('Signal Zone'),
                description: localize(
                    'Real-time market signals highlighting high-probability momentum and digit setups.'
                ),
                badge: localize('Signals'),
                category: 'signals',
                tab: DBOT_TABS.SIGNAL_ZONE,
                icon: <Activity size={20} />,
                accent: 'emerald',
            },
            {
                id: 'scanner',
                title: localize('Market Scanner'),
                description: localize(
                    'Scan Volatility 10–100 (1s) indices simultaneously for trend strength and digit imbalances.'
                ),
                badge: localize('Multi-Market'),
                category: 'signals',
                tab: DBOT_TABS.SCANNER,
                icon: <Radar size={20} />,
                accent: 'blue',
            },
            {
                id: 'matches-hub',
                title: localize('Matches Hub'),
                description: localize(
                    'Dedicated Matches/Differs probability matrix and live last-digit tracking.'
                ),
                badge: localize('Digits'),
                category: 'signals',
                tab: DBOT_TABS.MATCHES_HUB,
                icon: <Layers size={20} />,
                accent: 'amber',
            },
            {
                id: 'copy-trading',
                title: localize('Copy Trading'),
                description: localize(
                    'Mirror trades automatically across connected accounts with API token sync.'
                ),
                badge: localize('Sync'),
                category: 'automation',
                tab: DBOT_TABS.COPY_TRADING,
                icon: <Copy size={20} />,
                accent: 'blue',
            },
            {
                id: 'charts',
                title: localize('Charts & TradingView'),
                description: localize(
                    'SmartCharts and TradingView technical indicators for multi-timeframe price action analysis.'
                ),
                badge: localize('Pro Charts'),
                category: 'analytics',
                tab: DBOT_TABS.DERIV_T_VIEW,
                icon: <CandlestickChart size={20} />,
                accent: 'emerald',
            },
            {
                id: 'tutorials',
                title: localize('Analysis & Tutorials'),
                description: localize(
                    'Interactive walkthroughs, risk-management guides, and strategy breakdowns.'
                ),
                badge: localize('Learn'),
                category: 'analytics',
                tab: DBOT_TABS.TUTORIAL,
                icon: <GraduationCap size={20} />,
                accent: 'amber',
            },
        ],
        []
    );

    const markets: TMarketGroup[] = useMemo(
        () => [
            {
                id: 'synthetics',
                name: localize('Derived / Synthetics'),
                tagline: localize('24/7 simulated markets with constant volatility and zero weekend gaps.'),
                availability: localize('24/7 Live'),
                instruments: [
                    'Volatility 10 (1s)',
                    'Volatility 25 (1s)',
                    'Volatility 50 (1s)',
                    'Volatility 75 (1s)',
                    'Volatility 100 (1s)',
                    'Jump 10–100',
                    'Boom & Crash',
                ],
                contracts: ['Over/Under', 'Even/Odd', 'Matches/Differs', 'Rise/Fall', 'Accumulators', 'Multipliers'],
                ctaLabel: localize('Trade Synthetics'),
                ctaTab: DBOT_TABS.MANUAL_TRADER,
            },
            {
                id: 'forex',
                name: localize('Forex'),
                tagline: localize('Major, minor, and exotic currency pairs with tight spreads and flexible expiries.'),
                availability: localize('24/5 Markets'),
                instruments: ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'EUR/GBP', 'USD/CHF'],
                contracts: ['Rise/Fall', 'Higher/Lower', 'Touch/No Touch', 'Multipliers'],
                ctaLabel: localize('Open Charts'),
                ctaTab: DBOT_TABS.CHART,
            },
            {
                id: 'crypto',
                name: localize('Cryptocurrencies'),
                tagline: localize('Trade BTC, ETH, and leading digital assets around the clock without owning wallets.'),
                availability: localize('24/7 Live'),
                instruments: ['BTC/USD', 'ETH/USD', 'LTC/USD', 'XRP/USD', 'SOL/USD'],
                contracts: ['Rise/Fall', 'Multipliers', 'Turbos'],
                ctaLabel: localize('Trade Crypto'),
                ctaTab: DBOT_TABS.MANUAL_TRADER,
            },
            {
                id: 'commodities',
                name: localize('Commodities & Indices'),
                tagline: localize('Gold, Silver, Oil, and global stock indices for macro & session momentum.'),
                availability: localize('Market Hours'),
                instruments: ['Gold (XAU/USD)', 'Silver (XAG/USD)', 'US 500', 'US Tech 100', 'Wall Street 30'],
                contracts: ['Rise/Fall', 'Higher/Lower', 'Multipliers'],
                ctaLabel: localize('Scan Markets'),
                ctaTab: DBOT_TABS.SCANNER,
            },
        ],
        []
    );

    const visibleFeatures = useMemo(
        () => (activeCategory === 'all' ? features : features.filter(item => item.category === activeCategory)),
        [activeCategory, features]
    );

    const selectedMarket = useMemo(
        () => markets.find(m => m.id === activeMarket) || markets[0],
        [activeMarket, markets]
    );

    return (
        <section className='interactive-hub' aria-label={localize('Platform Overview and Quick Launch')}>
            {/* Hero Strip inspired by Deriv.com */}
            <div className='interactive-hub__hero'>
                <div className='interactive-hub__hero-copy'>
                    <span className='interactive-hub__eyebrow'>
                        <Sparkles size={14} />
                        {localize('POWERED BY DERIV')}
                    </span>
                    <h3 className='interactive-hub__hero-title'>
                        {localize('Trade manually, automate with bots, or act on live signals — all in one workspace.')}
                    </h3>
                    <p className='interactive-hub__hero-sub'>
                        {localize(
                            'Built for speed on mobile and desktop. Switch seamlessly between full-screen manual execution, no-code bots, and real-time digit analytics.'
                        )}
                    </p>
                </div>
                <div className='interactive-hub__hero-actions'>
                    <button
                        type='button'
                        className='interactive-hub__cta interactive-hub__cta--primary'
                        onClick={() => handleTabChange(DBOT_TABS.MANUAL_TRADER)}
                    >
                        {localize('Launch Manual Trader')}
                        <ArrowUpRight size={16} />
                    </button>
                    <button
                        type='button'
                        className='interactive-hub__cta interactive-hub__cta--secondary'
                        onClick={() => handleTabChange(DBOT_TABS.FREE_BOTS)}
                    >
                        {localize('Explore Free Bots')}
                    </button>
                </div>
            </div>

            {/* Interactive Feature Explorer */}
            <div className='interactive-hub__section'>
                <div className='interactive-hub__section-head'>
                    <div>
                        <h4 className='interactive-hub__section-title'>{localize('What BALKTRADERS Offers')}</h4>
                        <p className='interactive-hub__section-desc'>
                            {localize('Filter by category and jump straight into any tool.')}
                        </p>
                    </div>
                    <div className='interactive-hub__pills' role='tablist' aria-label={localize('Tool categories')}>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                type='button'
                                role='tab'
                                aria-selected={activeCategory === cat.id}
                                className={classNames('interactive-hub__pill', {
                                    'interactive-hub__pill--active': activeCategory === cat.id,
                                })}
                                onClick={() => setActiveCategory(cat.id)}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className='interactive-hub__grid'>
                    {visibleFeatures.map(feature => (
                        <button
                            key={feature.id}
                            type='button'
                            className={`interactive-hub__card interactive-hub__card--${feature.accent}`}
                            onClick={() => handleTabChange(feature.tab)}
                        >
                            <div className='interactive-hub__card-top'>
                                <span className='interactive-hub__card-icon'>{feature.icon}</span>
                                <span className='interactive-hub__card-badge'>{feature.badge}</span>
                            </div>
                            <div className='interactive-hub__card-title'>
                                {feature.title}
                                <ArrowUpRight size={15} className='interactive-hub__card-arrow' />
                            </div>
                            <p className='interactive-hub__card-desc'>{feature.description}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Interactive Markets & Contract Types Explorer */}
            <div className='interactive-hub__markets'>
                <div className='interactive-hub__markets-tabs' role='tablist' aria-label={localize('Markets')}>
                    {markets.map(market => (
                        <button
                            key={market.id}
                            type='button'
                            role='tab'
                            aria-selected={activeMarket === market.id}
                            className={classNames('interactive-hub__market-tab', {
                                'interactive-hub__market-tab--active': activeMarket === market.id,
                            })}
                            onClick={() => setActiveMarket(market.id)}
                        >
                            <span>{market.name}</span>
                            <small>{market.availability}</small>
                        </button>
                    ))}
                </div>

                <div className='interactive-hub__market-panel'>
                    <div className='interactive-hub__market-info'>
                        <div className='interactive-hub__market-header'>
                            <h5>{selectedMarket.name}</h5>
                            <span className='interactive-hub__market-status'>{selectedMarket.availability}</span>
                        </div>
                        <p>{selectedMarket.tagline}</p>

                        <div className='interactive-hub__tags-group'>
                            <span className='interactive-hub__tags-label'>{localize('Popular Instruments')}</span>
                            <div className='interactive-hub__tags'>
                                {selectedMarket.instruments.map(inst => (
                                    <span key={inst} className='interactive-hub__tag'>
                                        {inst}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className='interactive-hub__tags-group'>
                            <span className='interactive-hub__tags-label'>{localize('Available Trade Types')}</span>
                            <div className='interactive-hub__tags'>
                                {selectedMarket.contracts.map(contract => (
                                    <span
                                        key={contract}
                                        className='interactive-hub__tag interactive-hub__tag--contract'
                                    >
                                        {contract}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className='interactive-hub__market-action'>
                        <button
                            type='button'
                            className='interactive-hub__cta interactive-hub__cta--primary'
                            onClick={() => handleTabChange(selectedMarket.ctaTab)}
                        >
                            {selectedMarket.ctaLabel}
                            <ArrowUpRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default InteractiveHub;

