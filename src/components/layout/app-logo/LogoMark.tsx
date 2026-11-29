import { useEffect, useState } from 'react';
import { getPreviewAppName, subscribePreviewAppName } from '@/utils/live-branding-store';
import { getAppName } from '../../../utils/branding';

type TLogoMarkProps = {
    height?: number;
};

export const LogoMark = ({ height = 32 }: TLogoMarkProps) => {
    const [previewAppName, setPreviewAppName] = useState<string | null>(getPreviewAppName());

    useEffect(() => subscribePreviewAppName(setPreviewAppName), []);

    const appName = previewAppName || getAppName();

    return (
        <span className='app-header__logo-mark'>
            <span className='app-header__logo-img-wrapper' style={{ height: `${height}px`, width: `${height}px` }}>
                <img
                    className='app-header__logo-img'
                    src='/balktraders-logo.png'
                    alt={`${appName} logo`}
                    height={height}
                    width={height}
                />
            </span>
            <span className='app-header__logo-copy'>
                <span className='app-header__logo-text'>{appName}</span>
                <span className='app-header__logo-powered-by'>
                    powered by <strong>Deriv</strong>
                </span>
                <span className='app-header__tagline'>Trade with confidence</span>
            </span>
        </span>
    );
};
