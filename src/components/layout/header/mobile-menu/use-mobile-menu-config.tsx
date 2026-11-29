import { ComponentProps, ReactNode, useMemo } from 'react';
import RootStore from '@/stores/root-store';
import { LegacyLogout1pxIcon } from '@deriv/quill-icons/Legacy';
import { useTranslations } from '@deriv-com/translations';

export type TSubmenuSection = 'accountSettings' | 'cashier' | 'reports';

type TMenuConfig = {
    LeftComponent: React.ElementType;
    RightComponent?: ReactNode;
    as: 'a' | 'button';
    href?: string;
    label: ReactNode;
    onClick?: () => void;
    removeBorderBottom?: boolean;
    submenu?: TSubmenuSection;
    target?: ComponentProps<'a'>['target'];
    isActive?: boolean;
    variant?: 'logout';
}[];

const useMobileMenuConfig = (client?: RootStore['client'], onLogout?: () => void) => {
    const { localize } = useTranslations();

    const menuConfig = useMemo((): TMenuConfig[] => {
        if (!client?.is_logged_in || !onLogout) return [];

        return [
            [
                {
                    as: 'button',
                    label: localize('Log out'),
                    LeftComponent: LegacyLogout1pxIcon,
                    onClick: onLogout,
                    removeBorderBottom: true,
                    variant: 'logout',
                },
            ],
        ];
    }, [client, onLogout, localize]);

    return {
        config: menuConfig,
        hasMenuItems: menuConfig.some(section => section.length > 0),
    };
};

export default useMobileMenuConfig;
