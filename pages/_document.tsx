import React from 'react';
import { AppRegistry } from 'react-native';
import Document, { Head, Html, Main, NextScript } from 'next/document';
import Script from 'next/script';
import { captureException as sendLogToSentry } from '@sentry/nextjs';
import { ServerStyleSheet } from 'styled-components';

import { getStyleElement as getBreakpointResponsiveStyleElement } from '@headout/fresh-aer';

import { initializeNoScriptGTM } from 'Server/initializeTrackingScripts';

import Conditional from 'Components/common/conditional';
import { InlineFontFace, PreloadFontLinks } from 'Components/common/font';

import { isProductionEnvironment } from 'Utils/envUtils';
import { isWhitelabel } from 'Utils/hostUtils';
import {
	getFBAppId,
	getFBPageId,
	getGoogleAppClientId,
	getGTMAuth,
	getGTMKey,
	getGTMPreview,
} from 'Utils/keyUtils';
import { getSchemaMetaData } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getConfigs, getHost } from 'Utils/stateUtils';
import { getSEOLanguageLabel } from 'Utils/urlUtils';

import {
	APP_DEEP_LINKS,
	DEVICE_TYPE,
	RTL_LANGUAGE_CODES,
} from 'Constants/constants';

process.on('unhandledRejection', unhandledRejection => {
	// eslint-disable-next-line no-console
	console.log({ unhandledRejection });
	sendLogToSentry(unhandledRejection);
});

process.on('uncaughtException', uncaughtException => {
	// eslint-disable-next-line no-console
	console.log({ uncaughtException });
	sendLogToSentry(uncaughtException);
});

class MyDocument extends Document {
	static async getInitialProps(ctx: any) {
		const { store, req, res, query, pathname } = ctx;
		const { lang } = query;
		const sheet = new ServerStyleSheet();
		const originalRenderPage = ctx.renderPage;

		// RNW SSR Styling
		const appName = 'Headout';
		AppRegistry.registerComponent(appName, () => Main);
		const { getStyleElement: getReactNativeWebStyleElement } = (
			AppRegistry as any
		).getApplication(appName);

		try {
			ctx.renderPage = () =>
				originalRenderPage({
					enhanceApp: (App: any) => (props: any) =>
						sheet.collectStyles(<App {...props} />),
				});
			const deviceType = PlatformUtils.cdnDetectDevice(req);
			const host = getHost(store.getState());
			const favicon = getConfigs(store.getState())?.faviconUrl;
			const initialProps = await Document.getInitialProps(ctx);
			let stylesElement = (
				<>
					{initialProps.styles}
					{sheet.getStyleElement()}
					{getReactNativeWebStyleElement()}
					{getBreakpointResponsiveStyleElement()}
				</>
			);

			return {
				...initialProps,
				host,
				favicon,
				deviceType,
				lang: lang || 'en',
				styles: stylesElement,
				pathname,
			};
		} finally {
			sheet.seal();
		}
	}

	render() {
		const {
			// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<R... Remove this comment to see the full error message
			host,
			// @ts-expect-error TS(2339): Property 'favicon' does not exist on type 'Readonl... Remove this comment to see the full error message
			favicon,
			// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<R... Remove this comment to see the full error message
			lang,
			// @ts-expect-error TS(2339): Property 'pathname' does not exist on type 'Readon... Remove this comment to see the full error message
			pathname,
		} = this.props;
		const isWhitelabelHost = isWhitelabel({ host });
		const textDirection = RTL_LANGUAGE_CODES.includes(lang) ? 'rtl' : 'ltr';

		return (
			<Html dir={textDirection} lang={getSEOLanguageLabel(lang)}>
				<Head prefix='og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# product: http://ogp.me/ns/product#'>
					<meta charSet='UTF-8' />
					<link rel='alternate' href={APP_DEEP_LINKS.ANDROID} />
					<link rel='alternate' href={APP_DEEP_LINKS.IOS} />
					<link
						rel='preconnect dns-prefetch'
						href='//cdn-imgix.headout.com'
					/>
					<link
						rel='preconnect dns-prefetch'
						href='//cdn-imgix-open.headout.com'
					/>
					<PreloadFontLinks />
					<InlineFontFace />
					<link
						rel='preconnect dns-prefetch'
						href={process.env.NEXT_PUBLIC_ASSETS_CDN_BASE_URL}
					/>
					<link
						rel='preconnect dns-prefetch'
						href='//cdn-s3.headout.com'
					/>
					<link
						rel='preconnect dns-prefetch'
						href='//api.headout.com'
					/>
					<link
						rel='apple-touch-icon'
						type='image/png'
						href={favicon}
						sizes='180x180'
					/>
					<link
						rel='icon'
						type='image/png'
						href={favicon}
						sizes='48x48'
					/>
					<link
						rel='icon'
						type='image/png'
						href={favicon}
						sizes='32x32'
					/>
					<link
						rel='icon'
						type='image/png'
						href={favicon}
						sizes='16x16'
					/>
					<link rel='shortcut icon' href={favicon} />
					{PlatformUtils.isDesktop() ? null : (
						<meta
							name='viewport'
							content='initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0,width=device-width,user-scalable=no'
						/>
					)}
					{isWhitelabelHost ? null : (
						<meta
							name='apple-mobile-web-app-title'
							content='Headout'
						/>
					)}
					{isWhitelabelHost ? null : (
						<meta name='application-name' content='Headout' />
					)}
					{isWhitelabelHost ? null : (
						<meta
							name='p:domain_verify'
							content='a1b5af3919ef488eb7350f0e7a28d1cd'
						/>
					)}
					{isWhitelabelHost ? null : (
						<meta
							name='p:domain_verify'
							content='fca1f0b7079fc8430a6d6153aab037a4'
						/>
					)}
					{isWhitelabelHost ? null : (
						<meta
							property='fb:app_id'
							content={`${getFBAppId()}`}
						/>
					)}
					{isWhitelabelHost ? null : (
						<meta
							property='fb:pages'
							content={`${getFBPageId()}`}
						/>
					)}
					<meta
						name='google-signin-client_id'
						content={`${getGoogleAppClientId()}`}
					/>
					<meta name='theme-color' content='#ffffff' />
					<link
						rel='search'
						href='/static/json/opensearch.xml'
						type='application/opensearchdescription+xml'
						title='headout.com'
					/>
					{initializeNoScriptGTM(
						getGTMKey(DEVICE_TYPE.COMMON),
						getGTMAuth(),
						getGTMPreview(),
					)}
					<Script
						id={'initializeEventsLayer'}
						type='text/javascript'
						strategy={'beforeInteractive'}
					>
						{`var eventsLayer = window.eventsLayer || [];`}
					</Script>
					<script
						id='appSchemaMetaData'
						type='application/ld+json'
						dangerouslySetInnerHTML={{
							__html: JSON.stringify(getSchemaMetaData(pathname)),
						}}
					/>
					{isProductionEnvironment() ? (
						<Script
							id='newRelicPerformanceMonitoring'
							type='text/javascript'
							strategy='beforeInteractive'
							src={`${process.env.NEXT_PUBLIC_BASE_URL}/scripts/newrelic.js`}
						/>
					) : null}
					<Script
						id='partytown-config'
						strategy='beforeInteractive'
						data-partytown-config
						dangerouslySetInnerHTML={{
							__html: `
							partytown = {
								lib: "/_next/static/~partytown/",
								forward: ["dataLayer", "dataLayer.map", "dataLayer.push"],
								logCalls: true,
								logGetters: true,
								logSetters: true,
								logImageRequests: true,
								logMainAccess: true,
								logSendBeaconRequests: true,
								logStackTraces: false,
								logScriptExecution: true
							};
							`,
						}}
					/>

					<Conditional if={lang === 'ar'}>
						<link
							rel='preconnect'
							href='https://fonts.googleapis.com'
						/>
						<link
							rel='preconnect'
							href='https://fonts.gstatic.com'
							// @ts-expect-error TS(2322): Type 'boolean' is not assignable to type 'string'.
							crossOrigin
						/>
						<link
							href='https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;600&display=swap'
							rel='stylesheet'
						/>
					</Conditional>
				</Head>
				<body>
					<Main />
					<NextScript />
				</body>
			</Html>
		);
	}
}

export default MyDocument;
