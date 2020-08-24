import React from 'react';
import { useAmp } from 'next/amp';
import {
	getGTMKey,
	getGTMAuth,
	getGTMPreview,
	getAmplitudeKey,
	getExternalGTMKey,
} from 'Utils/keyUtils';
import {
	DEVICE_TYPE,
	AMPLITUDE_KEY,
	GTM_AMP_URL,
	GTM_AMP_AUTH_PROD,
	GTM_AMP_AUTH_DEV,
	GTM_AMP_KEY_PROD,
	GTM_AMP_KEY_DEV,
	GTM_AMP_PREVIEW_DEV,
	GTM_AMP_PREVIEW_PROD,
} from 'Constants/constants';
import {
	initializeAmplitude,
	initializeGTM,
} from 'Server/initializeTrackingScripts';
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

const Analytics = ({ host }) => {
	const externalGTMKey = getExternalGTMKey(host);

	return (
		<>
			{initializeGTM(
				getGTMKey(DEVICE_TYPE.COMMON, host),
				getGTMAuth(host),
				getGTMPreview(host),
			)}
			{externalGTMKey ? initializeGTM(externalGTMKey) : null}
			{initializeAmplitude(getAmplitudeKey())}
		</>
	);
};

const Styles = ({ deviceType, amp }) => {
	return (
		<Conditional if={!amp}>
			{deviceType === DEVICE_TYPE.DESKTOP ? (
				<link
					rel='stylesheet'
					type='text/css'
					href='/static/css/desktopStyles.css'
				/>
			) : (
				<link
					rel='stylesheet'
					type='text/css'
					href='/static/css/mobileStyles.css'
				/>
			)}
		</Conditional>
	);
};

const Fonts = ({ amp }) => {
	return (
		<Conditional if={!amp}>
			<link
				rel='preload'
				as='font'
				href='https://cdn-s3.headout.com/assets/fonts/avenir-roman.woff2'
				type='font/woff2'
				crossOrigin='anonymous'
			/>
			<link
				rel='preload'
				as='font'
				href='https://cdn-s3.headout.com/assets/fonts/avenir-black.woff2'
				type='font/woff2'
				crossOrigin='anonymous'
			/>
			<link
				rel='preload'
				as='font'
				href='https://cdn-s3.headout.com/assets/fonts/Graphik-Regular-Web.woff2'
				type='font/woff2'
				crossOrigin='anonymous'
			/>
			<link
				rel='preload'
				as='font'
				href='https://cdn-s3.headout.com/assets/fonts/Graphik-Medium-Web.woff2'
				type='font/woff2'
				crossOrigin='anonymous'
			/>
			<link
				rel='preload'
				as='font'
				href='https://cdn-s3.headout.com/assets/fonts/Graphik-Semibold-Web.woff'
				type='font/woff'
				crossOrigin='anonymous'
			/>
		</Conditional>
	);
};

const DocumentHead = ({ host, deviceType }) => {
	const amp = useAmp();

	return (
		<>
			<Conditional if={!amp}>
				<Analytics host={host} documentHead />
			</Conditional>
			<Styles deviceType={deviceType} amp={amp} />
			<Fonts amp={amp} />
		</>
	);
};

export default DocumentHead;
