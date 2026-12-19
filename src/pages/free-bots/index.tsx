import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { load } from '@/external/bot-skeleton';
import { save_types } from '@/external/bot-skeleton/constants/save-type';
import { useStore } from '@/hooks/useStore';
import { DBOT_TABS } from '@/constants/bot-contents';
import { Localize } from '@deriv-com/translations';
import OverUnderEngine from '@/components/over-under-engine';
import { createFolderBotEntries, type BotEntry, type MiniTab } from './bot-catalog';
import './free-bots.scss';

type BotXmlModule = { default: string };
type BotXmlContext = {
    (request: string): Promise<BotXmlModule>;
    keys(): string[];
};

const free_bot_xml_context = (
    require as typeof require & {
        context: (
            directory: string,
            recursive: boolean,
            pattern: RegExp,
            mode: 'lazy'
        ) => BotXmlContext;
    }
).context('../../../bots/', false, /\.xml$/, 'lazy');

const BookmarkIcon = () => (
    <svg viewBox='0 0 24 24' width='13' height='13' fill='none' stroke='currentColor' strokeWidth='2'>
        <path d='M6 3.5h12a1 1 0 0 1 1 1V21l-7-4-7 4V4.5a1 1 0 0 1 1-1Z' strokeLinejoin='round' />
    </svg>
);

const LoadBotIcon = () => (
    <svg viewBox='0 0 24 24' width='13' height='13' fill='none' stroke='currentColor' strokeWidth='2'>
        <path d='M12 3v12m0 0-4-4m4 4 4-4M4 21h16' strokeLinecap='round' strokeLinejoin='round' />
    </svg>
);

const MINI_TABS: MiniTab[] = ['POPULAR', 'NORMAL', 'PREMIUM', 'CLASSICS', 'AI BOTS', 'NEW BOTS'];

const TAB_LABELS: Record<MiniTab, string> = {
    POPULAR: 'POPULAR',
    NORMAL: 'NORMAL',
    PREMIUM: 'PREMIUM',
    CLASSICS: 'CLASSICS',
    'AI BOTS': 'AI BOTS',
    'NEW BOTS': 'NEW BOTS',
};

const TAB_CONFIG: Record<MiniTab, { badge: string; cardBorder: string }> = {
    POPULAR: {
        badge: '🔥',
        cardBorder: 'linear-gradient(135deg, #fb7185 0%, #f97316 50%, #facc15 100%)',
    },
    NORMAL: {
        badge: '📊',
        cardBorder: 'linear-gradient(135deg, #f7c53b 0%, #3b82f6 50%, #f7c53b 100%)',
    },
    PREMIUM: {
        badge: '👑',
        cardBorder: 'linear-gradient(135deg, #ffd700 0%, #ff9500 50%, #ffd700 100%)',
    },
    CLASSICS: {
        badge: '🏛️',
        cardBorder: 'linear-gradient(135deg, #cd7f32 0%, #8b4513 50%, #cd7f32 100%)',
    },
    'AI BOTS': {
        badge: '🤖',
        cardBorder: 'linear-gradient(135deg, #34d399 0%, #0f766e 50%, #34d399 100%)',
    },
    'NEW BOTS': {
        badge: '🛒',
        cardBorder: 'linear-gradient(135deg, #38bdf8 0%, #6366f1 50%, #a78bfa 100%)',
    },
};

const CURATED_BOTS: BotEntry[] = [
    {
        id: 'even_odd_switcher',
        xml_file: 'even_odd_switcher',
        name: 'Even/Odd Switcher',
        description: 'Digit strategy that automatically switches between Even and Odd trade conditions with configurable stake management.',
        tab: 'NORMAL',
        difficulty: 'Intermediate',
    },
];

const FREE_BOTS = [...CURATED_BOTS, ...createFolderBotEntries(free_bot_xml_context.keys())];

const POPULAR_BOT_IDS = new Set([
    'even_odd_switcher',
]);
// ─────────────────────────────────────────────────────────────────────────────

const FreeBots = observer(() => {
    const { dashboard } = useStore();
    const { setActiveTab: setDashboardTab } = dashboard;
    const [importing, setImporting] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<MiniTab>(() =>
        window.location.hash === '#over_under_engine' ? 'AI BOTS' : 'NORMAL'
    );

    const handleImport = async (bot: BotEntry) => {
        setImporting(bot.id);
        try {
            const xml_module =
                bot.source === 'folder'
                    ? await free_bot_xml_context(`./${bot.xml_file}.xml`)
                    : await import(`../../xml/${bot.xml_file}.xml`);
            const block_string = xml_module.default;
            const workspace = (window as any).Blockly?.derivWorkspace;

            setDashboardTab(DBOT_TABS.BOT_BUILDER);

            if (workspace) {
                await load({
                    block_string,
                    workspace,
                    file_name: bot.name,
                    from: save_types.LOCAL,
                    show_snackbar: true,
                    drop_event: undefined,
                    strategy_id: undefined,
                    showIncompatibleStrategyDialog: undefined,
                });
            } else {
                setTimeout(async () => {
                    const ws = (window as any).Blockly?.derivWorkspace;
                    if (ws) {
                        await load({
                            block_string,
                            workspace: ws,
                            file_name: bot.name,
                            from: save_types.LOCAL,
                            show_snackbar: true,
                            drop_event: undefined,
                            strategy_id: undefined,
                            showIncompatibleStrategyDialog: undefined,
                        });
                    }
                }, 800);
            }
        } catch (err) {
            console.error('Failed to import bot:', err);
        } finally {
            setImporting(null);
        }
    };

    const visible_bots =
        activeTab === 'POPULAR'
            ? FREE_BOTS.filter(bot => POPULAR_BOT_IDS.has(bot.id))
            : activeTab === 'AI BOTS'
                ? []
            : FREE_BOTS.filter(bot => bot.tab === activeTab);

    return (
        <div className='free-bots'>
            <div className='free-bots__mini-tabs'>
                {MINI_TABS.map(tab => (
                    <button
                        key={tab}
                        className={`free-bots__mini-tab free-bots__mini-tab--${tab.toLowerCase().replace(/\s+/g, '-')}${activeTab === tab ? ' free-bots__mini-tab--active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                        aria-pressed={activeTab === tab}
                    >
                        <span className='free-bots__mini-tab-badge'>{TAB_CONFIG[tab].badge}</span>
                        {TAB_LABELS[tab]}
                    </button>
                ))}
            </div>

            {activeTab === 'AI BOTS' ? (
                <OverUnderEngine />
            ) : visible_bots.length > 0 ? (
                <div className='free-bots__grid'>
                    {visible_bots.map(bot => {
                        const is_loading = importing === bot.id;
                        const variant = bot.tab === 'PREMIUM' ? 'premium' : bot.tab === 'CLASSICS' ? 'classics' : 'normal-tab';
                        return (
                            <div key={bot.id} className={`free-bots__card free-bots__card--${variant}`}>
                                <div className='free-bots__card-thumb'>
                                    <span className='free-bots__card-thumb-tag'>{TAB_LABELS[bot.tab]}</span>
                                    <span className='free-bots__card-thumb-action' aria-hidden='true'>
                                        <BookmarkIcon />
                                    </span>
                                </div>
                                <div className='free-bots__card-body'>
                                    <span className='free-bots__card-access'>
                                        <Localize i18n_default_text='Open Access' />
                                    </span>
                                    <h3 className='free-bots__card-name'>{bot.name}</h3>
                                </div>
                                <button
                                    className={`free-bots__card-btn free-bots__card-btn--${variant}${is_loading ? ' free-bots__card-btn--loading' : ''}`}
                                    onClick={() => handleImport(bot)}
                                    disabled={is_loading}
                                >
                                    <LoadBotIcon />
                                    {is_loading ? (
                                        <Localize i18n_default_text='Importing…' />
                                    ) : (
                                        <Localize i18n_default_text='Load bot' />
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className='free-bots__empty'>
                    <Localize i18n_default_text='No bots here yet. Check back soon!' />
                </div>
            )}
        </div>
    );
});

export default FreeBots;
