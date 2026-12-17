// @ts-nocheck — vendored bot code with known upstream type gaps; see AGENTS.md
import React from 'react';
import classNames from 'classnames';
import { Icon } from '@/utils/tmp/dummy';
import Counter from '../counter';

type TTabProps = {
    active_icon_color?: string;
    active_tab_ref?: React.RefObject<HTMLLIElement> | null;
    bottom?: boolean;
    className?: string;
    count: number;
    header_content: React.ReactElement;
    header_fit_content?: boolean;
    icon_color?: string;
    icon_size?: number;
    icon: string;
    id?: string;
    is_active: boolean;
    is_label_hidden?: boolean;
    is_scrollable?: boolean;
    label: string;
    onClick: React.MouseEventHandler<HTMLLIElement>;
    setActiveLineStyle: () => void;
    top: boolean;
};

const Tab = ({
    active_icon_color = '',
    active_tab_ref,
    bottom = false,
    className = '',
    count,
    header_content,
    header_fit_content = false,
    icon_color = '',
    icon_size = 0,
    icon,
    id = '',
    is_active,
    is_label_hidden,
    is_scrollable,
    label,
    onClick,
    setActiveLineStyle,
    top,
}: TTabProps) => {
    React.useEffect(() => {
        setActiveLineStyle();
    }, [count, label, header_content, setActiveLineStyle]);

    const classes = classNames('dc-tabs__item', {
        'dc-tabs__active': is_active,
        [`dc-tabs__active--${className}`]: className && is_active,
        'dc-tabs__item--top': top,
        'dc-tabs__item--bottom': bottom,
        'dc-tabs__item--header-fit-content': header_fit_content,
        'dc-tabs__item--is-hidden': is_label_hidden,
        [`dc-tabs__item--${className}`]: className,
        'dc-tabs__item--is-scrollable-and-active': is_scrollable && is_active,
    });
    const title_color = is_active ? active_icon_color : icon_color;
    const is_main_navigation = className === 'main__tabs';

    const handleMainNavigationKeyDown = (event: React.KeyboardEvent<HTMLLIElement>) => {
        if (!is_main_navigation) return;

        const tab_list = event.currentTarget.closest('[role="tablist"]');
        const tabs = Array.from(tab_list?.querySelectorAll<HTMLLIElement>('[role="tab"]') ?? []).filter(
            tab => window.getComputedStyle(tab).display !== 'none'
        );
        const current_index = tabs.indexOf(event.currentTarget);
        if (current_index < 0 || tabs.length === 0) return;

        const is_rtl = window.getComputedStyle(event.currentTarget).direction === 'rtl';
        let next_index: number | null = null;
        if (event.key === 'ArrowRight') {
            next_index = (current_index + (is_rtl ? -1 : 1) + tabs.length) % tabs.length;
        } else if (event.key === 'ArrowLeft') {
            next_index = (current_index + (is_rtl ? 1 : -1) + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
            next_index = 0;
        } else if (event.key === 'End') {
            next_index = tabs.length - 1;
        }

        if (next_index === null) return;
        event.preventDefault();
        tabs[next_index].focus();
        tabs[next_index].click();
    };

    return (
        <li
            id={id}
            className={classes}
            style={{ color: title_color }}
            onClick={onClick}
            onKeyDown={is_main_navigation ? handleMainNavigationKeyDown : undefined}
            ref={active_tab_ref}
            role={is_main_navigation ? 'tab' : undefined}
            aria-selected={is_main_navigation ? is_active : undefined}
            tabIndex={is_main_navigation ? (is_active ? 0 : -1) : undefined}
        >
            {icon && <Icon icon={icon} size={icon_size} custom_color={title_color} className='dc-tabs__item__icon' />}
            {header_content || label}
            {!!count && <Counter className='dc-tabs__item__counter' count={count} />}
        </li>
    );
};

export default Tab;
