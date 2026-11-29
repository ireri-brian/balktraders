import { useEffect, useState } from 'react';
import './index-navigator-loader.scss';

type TIndexNavigatorLoaderProps = {
    isInitializing?: boolean;
    isExiting?: boolean;
};

const PROGRESS_DURATION_MS = 4000;

const IndexNavigatorLoader = ({ isInitializing = true, isExiting = false }: TIndexNavigatorLoaderProps) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const startedAt = performance.now();
        const timer = window.setInterval(() => {
            const elapsed = performance.now() - startedAt;
            setProgress(Math.min(100, Math.round((elapsed / PROGRESS_DURATION_MS) * 100)));
        }, 40);

        return () => window.clearInterval(timer);
    }, []);

    const status = progress >= 100 ? 'WORKSPACE READY' : 'PREPARING YOUR WORKSPACE';

    return (
        <main
            className={`index-navigator-loader${isExiting ? ' index-navigator-loader--exiting' : ''}`}
            aria-busy={isInitializing}
            aria-live='polite'
        >
            <section className='index-navigator-loader__card' aria-label='BALKTRADERS is loading'>
                <span className='index-navigator-loader__badge' aria-hidden='true'>B</span>
                <p className='index-navigator-loader__eyebrow'>BALKTRADERS</p>
                <h1>Trade with confidence</h1>
                <p className='index-navigator-loader__description'>Preparing your trading workspace</p>
                <div
                    className='index-navigator-loader__progress'
                    role='progressbar'
                    aria-label='Loading trading workspace'
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                >
                    <span className='index-navigator-loader__progress-fill' style={{ width: `${progress}%` }} />
                </div>
                <div className='index-navigator-loader__progress-meta'>
                    <span>{status}</span>
                    <strong>{progress}%</strong>
                </div>
                <p className='index-navigator-loader__provider'>Deriv trading services</p>
            </section>
        </main>
    );
};

export default IndexNavigatorLoader;
