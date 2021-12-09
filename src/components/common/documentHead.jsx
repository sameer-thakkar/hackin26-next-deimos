/* eslint-disable */
import React from 'react';
import { useAmp } from 'next/amp';
import {
	AMPLITUDE_KEY,
	GTM_AMP_AUTH_DEV,
	GTM_AMP_AUTH_PROD,
	GTM_AMP_KEY_DEV,
	GTM_AMP_KEY_PROD,
	GTM_AMP_PREVIEW_DEV,
	GTM_AMP_PREVIEW_PROD,
	GTM_AMP_URL,
} from 'Constants/constants';
import { isProductionEnvironment } from 'Utils/envUtils';
import Conditional from './conditional';

export const AmpAnalytics = () => {
	const amp = useAmp();

	if (!amp) return null;

	let gtmConfig;
	let amplitudeKey;

	if (isProductionEnvironment()) {
		gtmConfig = `${GTM_AMP_URL}?id=${GTM_AMP_KEY_PROD}&gtm_auth=${GTM_AMP_AUTH_PROD}&gtm_preview=${GTM_AMP_PREVIEW_PROD}&gtm_cookies_win=x`;
		amplitudeKey = AMPLITUDE_KEY.PROD;
	} else {
		gtmConfig = `${GTM_AMP_URL}?id=${GTM_AMP_KEY_DEV}&gtm_auth=${GTM_AMP_AUTH_DEV}&gtm_preview=${GTM_AMP_PREVIEW_DEV}&gtm_cookies_win=x`;
		amplitudeKey = AMPLITUDE_KEY.SANDBOX;
	}

	return (
		<>
			<amp-analytics config={gtmConfig} data-credentials='include' />

			<amp-analytics type='amplitude' id='amplitude'>
				<script
					type='application/json'
					dangerouslySetInnerHTML={{
						__html: `
        					{
        						"vars": {
        						    "apiKey": "${amplitudeKey}"
        						}
        					}
						`,
					}}
				></script>
			</amp-analytics>
		</>
	);
};
