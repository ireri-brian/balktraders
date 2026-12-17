import { fireEvent, render, screen } from '@testing-library/react';
import Tab from '../tab';

jest.mock('../../counter', () => () => null);

const renderMainTabs = (dashboardClick = jest.fn(), builderClick = jest.fn()) => {
    render(
        <ul role='tablist'>
            <Tab
                className='main__tabs'
                count={0}
                header_content={<span>Dashboard</span>}
                icon=''
                id='dashboard'
                is_active
                label='Dashboard'
                onClick={dashboardClick}
                setActiveLineStyle={jest.fn()}
                top
            />
            <Tab
                className='main__tabs'
                count={0}
                header_content={<span>Bot Builder</span>}
                icon=''
                id='bot-builder'
                is_active={false}
                label='Bot Builder'
                onClick={builderClick}
                setActiveLineStyle={jest.fn()}
                top
            />
        </ul>
    );
    return { dashboardClick, builderClick };
};

describe('main navigation tabs', () => {
    it('supports arrow-key selection and focus', () => {
        const { builderClick } = renderMainTabs();
        const dashboardTab = screen.getByRole('tab', { name: 'Dashboard', selected: true });
        const builderTab = screen.getByRole('tab', { name: 'Bot Builder', selected: false });

        dashboardTab.focus();
        fireEvent.keyDown(dashboardTab, { key: 'ArrowRight' });

        expect(builderTab).toHaveFocus();
        expect(builderClick).toHaveBeenCalledTimes(1);
    });

    it('supports Home and End navigation shortcuts', () => {
        const { dashboardClick, builderClick } = renderMainTabs();
        const dashboardTab = screen.getByRole('tab', { name: 'Dashboard' });
        const builderTab = screen.getByRole('tab', { name: 'Bot Builder' });

        dashboardTab.focus();
        fireEvent.keyDown(dashboardTab, { key: 'End' });
        fireEvent.keyDown(builderTab, { key: 'Home' });

        expect(builderClick).toHaveBeenCalledTimes(1);
        expect(dashboardClick).toHaveBeenCalledTimes(1);
        expect(dashboardTab).toHaveFocus();
    });
});
