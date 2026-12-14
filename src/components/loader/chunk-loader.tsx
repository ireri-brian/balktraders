import { isPreviewMode, PREVIEW_BASE_PATH } from '@/utils/is-preview-mode';
import './chunk-loader.scss';

export default function ChunkLoader({ message }: { message?: string }) {
    const svgSrc = isPreviewMode() ? `${PREVIEW_BASE_PATH}/inapp.svg` : '/inapp.svg';

    return (
        <div className='chunk-loader-overlay' role='status' aria-live='polite' aria-busy='true'>
            <img className='chunk-loader-overlay__svg' src={svgSrc} alt='Loading' />
            {message && <div className='chunk-loader-overlay__message'>{message}</div>}
        </div>
    );
}
