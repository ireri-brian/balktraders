// @ts-nocheck — vendored bot code with known upstream type gaps; see AGENTS.md
// TODO: Complete MobX integration for popup functionality
// Some code is kept commented out pending popup integration
import React from 'react';
import classNames from 'classnames';
import { observer } from 'mobx-react-lite';
import Text from '@/components/shared_ui/text';
import { DBOT_TABS } from '@/constants/bot-contents';
import { useStore } from '@/hooks/useStore';
import {
    DerivLightBotBuilderIcon,
    DerivLightGoogleDriveIcon,
    DerivLightLocalDeviceIcon,
    DerivLightMyComputerIcon,
    DerivLightQuickStrategyIcon,
} from '@deriv/quill-icons/Illustration';
import { Localize } from '@deriv-com/translations';
/* [AI] - Analytics event tracking removed - see migrate-docs/MONITORING_PACKAGES.md for re-implementation guide */
/* [/AI] */
import DashboardBotList from './bot-list/dashboard-bot-list';

type TCardProps = {
    has_dashboard_strategies: boolean;
    is_mobile: boolean;
};

type TCardArray = {
    id: string;
    icon: React.ReactElement;
    content: React.ReactElement;
    callback: () => void;
    isDisabled?: boolean;
};

const Cards = observer(({ is_mobile, has_dashboard_strategies }: TCardProps) => {
    const { dashboard, load_modal, quick_strategy, google_drive } = useStore();
    const { toggleLoadModal, setActiveTabIndex } = load_modal;
    const { setActiveTab } = dashboard;
    const { setFormVisibility } = quick_strategy;
    const { is_google_drive_configured } = google_drive;

    const openFileLoader = (active_index: number) => {
        toggleLoadModal();
        setActiveTabIndex(active_index);
        setActiveTab(DBOT_TABS.BOT_BUILDER);
    };

    const actions: TCardArray[] = [
        {
            id: 'my-computer',
            icon: is_mobile ? (
                <DerivLightLocalDeviceIcon height='48px' width='48px' />
            ) : (
                <DerivLightMyComputerIcon height='48px' width='48px' />
            ),
            content: <Localize i18n_default_text='Local' />,
            callback: () => {
                openFileLoader(is_mobile ? 0 : 1);
                /* [AI] - Analytics event tracking removed - see migrate-docs/MONITORING_PACKAGES.md for re-implementation guide */
                /* [/AI] */
            },
        },
        {
            id: 'google-drive',
            icon: <DerivLightGoogleDriveIcon height='48px' width='48px' />,
            content: <Localize i18n_default_text='Google Drive' />,
            callback: () => {
                if (is_google_drive_configured) {
                    openFileLoader(is_mobile ? 1 : 2);
                }
            },
            isDisabled: !is_google_drive_configured,
        },
        {
            id: 'bot-builder',
            icon: <DerivLightBotBuilderIcon height='48px' width='48px' />,
            content: <Localize i18n_default_text='Bot builder' />,
            callback: () => {
                setActiveTab(DBOT_TABS.BOT_BUILDER);
                /* [AI] - Analytics event tracking removed - see migrate-docs/MONITORING_PACKAGES.md for re-implementation guide */
                /* [/AI] */
            },
        },
        {
            id: 'quick-strategy',
            icon: <DerivLightQuickStrategyIcon height='48px' width='48px' />,
            content: <Localize i18n_default_text='AI Bot Generator' />,
            callback: () => {
                setActiveTab(DBOT_TABS.BOT_BUILDER);
                setFormVisibility(true);
                /* [AI] - Analytics event tracking removed - see migrate-docs/MONITORING_PACKAGES.md for re-implementation guide */
                /* [/AI] */
            },
        },
    ];

    return (
        <div
            className={classNames('tab__dashboard__table', {
                'tab__dashboard__table--minimized': has_dashboard_strategies && is_mobile,
            })}
        >
            <div
                className={classNames('tab__dashboard__table__tiles', {
                    'tab__dashboard__table__tiles--minimized': has_dashboard_strategies && is_mobile,
                })}
                id='tab__dashboard__table__tiles'
            >
                {actions.map(({ icon, content, callback, id, isDisabled }) => (
                    <button
                        key={id}
                        type='button'
                        className={classNames('tab__dashboard__table__block', {
                            'tab__dashboard__table__block--minimized': has_dashboard_strategies && is_mobile,
                        })}
                        id={id}
                        onClick={callback}
                        disabled={isDisabled}
                        title={isDisabled ? 'Google Drive is not configured' : undefined}
                    >
                        <span
                            className={classNames('tab__dashboard__table__images', {
                                'tab__dashboard__table__images--minimized': has_dashboard_strategies,
                            })}
                            aria-hidden='true'
                        >
                            {icon}
                        </span>
                        <Text color='prominent' size={is_mobile ? 'xxs' : 'xs'}>
                            {content}
                        </Text>
                    </button>
                ))}
            </div>
            <DashboardBotList />
        </div>
    );
});

export default Cards;
