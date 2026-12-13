import { getUrlBase } from '@deriv/shared';
import { setSmartChartsPublicPath } from '@deriv-com/smartcharts-champion';

// Set SmartCharts public path
const manual_trader_base = window.location.pathname.match(/^(\/(?:bot\/preview\/)?manual-trader)(?:\/|$)/)?.[1] || '';
setSmartChartsPublicPath(getUrlBase(`${manual_trader_base}/js/smartcharts/`));

// Export all SmartChart components directly
export {
    SmartChart,
    ChartTitle,
    ChartSize,
    ChartMode,
    DrawTools,
    Share,
    StudyLegend,
    Views,
    ToolbarWidget,
    FastMarker,
    RawMarker,
} from '@deriv-com/smartcharts-champion';
