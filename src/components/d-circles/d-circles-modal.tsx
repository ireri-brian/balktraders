import React from 'react';
import { observer } from 'mobx-react-lite';
import IframeWidgetModal from '@/components/iframe-widget/iframe-widget-modal';
import { useStore } from '@/hooks/useStore';
import { localize } from '@deriv-com/translations';

const DCirclesModal = observer(() => {
    const { dashboard } = useStore();
    const { is_d_circles_modal_visible, setDCirclesModalVisibility } = dashboard;
    const appPath = process.env.NEXT_PUBLIC_APP_BUILD === 'true' ? '/bot/preview' : '';

    return (
        <IframeWidgetModal
            is_visible={is_d_circles_modal_visible}
            onClose={setDCirclesModalVisibility}
            header={localize('D-Circles')}
            src={`${appPath}/d-circles/`}
            title='D-Circles'
        />
    );
});

export default DCirclesModal;
