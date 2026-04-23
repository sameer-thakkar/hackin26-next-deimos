import { useSelector } from 'react-redux';

import { useReportVitals } from '@headout/espeon/hooks/useReportVitals';
import {
	detectBrowser,
	sendWebVitalsToOmniscient,
} from '@headout/espeon/utils/webVitals';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

const useReportVitalsWithOmniscient = () => {
	const currentPage = useSelector((state: any) => state?.page?.currentPage);
	const isDesktop = PlatformUtils.isDesktop();
	const platform = isDesktop ? 'desktop' : 'mobile';
	const pageType = currentPage || 'unknown';
	const mbType = 'headout';
	const omniscientUrl = process.env.NEXT_PUBLIC_OMNISCIENT_URL;

	useReportVitals({
		onReport: metrics => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.WEB_VITALS_CAPTURED,
				...metrics,
			});

			if (omniscientUrl) {
				sendWebVitalsToOmniscient(omniscientUrl, {
					event: ANALYTICS_EVENTS.WEB_VITALS_CAPTURED,
					browser: detectBrowser(),
					platform,
					mbType,
					pageType: pageType.toLowerCase(),
					...metrics,
				});
			}
		},
	});
};

export default useReportVitalsWithOmniscient;
