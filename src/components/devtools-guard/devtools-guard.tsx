import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LogoMark } from '@/components/layout/app-logo/LogoMark';
import './devtools-guard.scss';

const DETECTION_INTERVAL = 800;
const DIMENSION_THRESHOLD = 160;
const DEVTOOLS_GUARD_ENABLED = false;
function detectDevToolsOpen(initialViewport?: { width: number; height: number; outerWidth: number; outerHeight: number }) {
    if (typeof window === 'undefined') return false;

    const widthDiff = window.outerWidth - window.innerWidth;
    const heightDiff = window.outerHeight - window.innerHeight;
    const isLarge = widthDiff > DIMENSION_THRESHOLD || heightDiff > DIMENSION_THRESHOLD;
    const viewportChangedByEmulation =
        initialViewport &&
        window.outerWidth === initialViewport.outerWidth &&
        window.outerHeight === initialViewport.outerHeight &&
        (Math.abs(window.innerWidth - initialViewport.width) > DIMENSION_THRESHOLD ||
            Math.abs(window.innerHeight - initialViewport.height) > DIMENSION_THRESHOLD);

    let isOpened = isLarge || !!viewportChangedByEmulation;

    try {
        const start = performance.now();
        // eslint-disable-next-line no-debugger
        debugger;
        const end = performance.now();
        if (end - start > 100) isOpened = true;
    } catch {
        // ignore
    }

    return isOpened;
}

const DevToolsGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [devtoolsOpen, setDevtoolsOpen] = useState(false);
    const wasOpen = useRef(false);
    const timeoutRef = useRef<number | null>(null);

    useEffect(() => {
        if (!DEVTOOLS_GUARD_ENABLED) return;

        const initialViewport = {
            width: window.innerWidth,
            height: window.innerHeight,
            outerWidth: window.outerWidth,
            outerHeight: window.outerHeight,
        };

        const check = () => {
            const open = detectDevToolsOpen(initialViewport);
            if (open && !devtoolsOpen) {
                setDevtoolsOpen(true);
            }
            if (!open && wasOpen.current) {
                window.location.reload();
            }
            wasOpen.current = open;
        };

        const intervalId = window.setInterval(check, DETECTION_INTERVAL);
        window.addEventListener('resize', check, true);
        check();

        const handleKeyDown = (event: KeyboardEvent) => {
            const keys = [
                'F12',
                'I',
                'J',
                'C',
                'U',
                'M',
            ];
            const lowerKey = event.key.toUpperCase();
            if (
                event.key === 'F12' ||
                ((event.ctrlKey || event.metaKey) && event.shiftKey && keys.includes(lowerKey)) ||
                ((event.ctrlKey || event.metaKey) && lowerKey === 'U')
            ) {
                event.preventDefault();
                setDevtoolsOpen(true);
            }
        };

        window.addEventListener('keydown', handleKeyDown, true);

        return () => {
            window.clearInterval(intervalId);
            window.removeEventListener('resize', check, true);
            window.removeEventListener('keydown', handleKeyDown, true);
            if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
        };
    }, []);

    const overlay = useMemo(
        () => (
            <main className='devtools-guard' role='alertdialog' aria-modal='true'>
                <div className='devtools-guard__inner'>
                    <div className='devtools-guard__logo'>
                        <LogoMark height={72} />
                    </div>
                    <h1>Developer tools detected</h1>
                    <p>The app is protected while developer tools are open.</p>
                    <p className='devtools-guard__instruction'>
                        Close Developer Tools completely, then reload this page. The protection will remain active until
                        the tools are closed.
                    </p>
                </div>
            </main>
        ),
        []
    );

    return <>{DEVTOOLS_GUARD_ENABLED && devtoolsOpen ? overlay : children}</>;
};

export default DevToolsGuard;
