type TTabsTitle = {
    [key: string]: string | number;
};

type TDashboardTabIndex = {
    [key: string]: number;
};

export const tabs_title: TTabsTitle = Object.freeze({
    WORKSPACE: 'Workspace',
    CHART: 'Chart',
});

export const DBOT_TABS: TDashboardTabIndex = Object.freeze({
    DASHBOARD: 0,
    BOT_BUILDER: 1,
    MANUAL_TRADER: 2,
    D_CIRCLES: 3,
    FREE_BOTS: 4,
    BULK_TRADER: 5,
    SIGNAL_ZONE: 6,
    SCANNER: 7,
    MATCHES_HUB: 8,
    CHART: 9,
    DERIV_T_VIEW: 10,
    COPY_TRADING: 11,
    ANALYSIS: 12,
    TUTORIAL: 13,
});

export const MAX_STRATEGIES = 10;

export const TAB_IDS = [
    'id-dbot-dashboard',
    'id-bot-builder',
    'id-manual-trader',
    'id-d-circles',
    'id-free-bots',
    'id-bulk-trader',
    'id-signal-zone',
    'id-scanner',
    'id-matches-hub',
    'id-charts',
    'id-deriv-t-view',
    'id-copy-trading',
    'id-analysis',
    'id-tutorials',
];

export const DEBOUNCE_INTERVAL_TIME = 500;
