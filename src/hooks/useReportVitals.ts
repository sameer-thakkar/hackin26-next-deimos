import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { useReportVitals } from '@headout/espeon/hooks/useReportVitals';
import {
	detectBrowser,
	sendWebVitalsToOmniscient,
} from '@headout/espeon/utils/webVitals';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getHost, getProduct } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

const useReportVitalsWithOmniscient = () => {
	const currentPage = useSelector((state: any) => state?.page?.currentPage);
	const isDesktop = PlatformUtils.isDesktop();
	const platform = isDesktop ? 'desktop' : 'mobile';
	const pageType = currentPage || 'unknown';
	const { query } = useRouter();
	const product = useSelector((state: any) => getProduct(state, query?.id));
	const pageSubType = 'unknown';
	const service = 'next-deimos';
	const host = useSelector(getHost);
	const domain = host || 'unknown';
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
					pageSubType,
					service,
					domain,
					pageType: pageType.toLowerCase(),
					...metrics,
				});
			}
		},
	});
};

export default useReportVitalsWithOmniscient;
