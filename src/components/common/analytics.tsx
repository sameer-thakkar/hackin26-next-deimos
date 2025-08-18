import React, { useEffect } from 'react';
import Cookies from 'js-cookie';

import { initializeGTM } from 'Server/initializeTrackingScripts';

import useAttribution from 'Hooks/useAttribution';
import useReportVitals from 'Hooks/useReportVitals';
import { trackEvent } from 'Utils/analytics';
import {
	getExternalGTMKey,
	getGTMAuth,
	getGTMKey,
	getGTMPreview,
} from 'Utils/keyUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { COOKIE, DEVICE_TYPE } from 'Constants/constants';
import { useGetAndSetExperiments } from 'Hooks/useGetSetExperiment';

const Analytics = ({ host }: any) => {
	const externalGTMKey = getExternalGTMKey(host);
	useReportVitals();
	useAttribution();

	useEffect(() => {
		const isMixpanelSessionRecorded = Cookies.get(COOKIE.MIXPANEL_REPLAY);
		if (isMixpanelSessionRecorded) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.MIXPANEL_SESSION_REPLAY,
				[ANALYTICS_PROPERTIES.IS_SESSION_RECORDED]:
					isMixpanelSessionRecorded,
			});
		}
	}, []);

	return (
		<>
			{initializeGTM(
				getGTMKey(DEVICE_TYPE.COMMON),
				getGTMAuth(),
				getGTMPreview(),
			)}
			{/* @ts-expect-error TS(2554): Expected 3 arguments, but got 1. */}
			{externalGTMKey ? initializeGTM(externalGTMKey) : null}
		</>
	);
};

export default Analytics;
