import React from 'react';
import { AppRegistry } from 'react-native';
import Document, { Head, Html, Main, NextScript } from 'next/document';
import Script from 'next/script';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../public/static/... Remove this comment to see the full error message
import desktopCss from '!!raw-loader!../public/static/css/desktopStyles.css';
// @ts-expect-error TS(2307): Cannot find module '!!raw-loader!../public/static/... Remove this comment to see the full error message
import mobileCss from '!!raw-loader!../public/static/css/mobileStyles.css';
import { captureException as sendLogToSentry } from '@sentry/nextjs';
import { ServerStyleSheet } from 'styled-components';

import { getStyleElement as getBreakpointResponsiveStyleElement } from '@headout/fresh-aer';

import {
	initializeNoScriptGTM,
	newRelicPerformanceMonitoring,
} from 'Server/initializeTrackingScripts';

import Conditional from 'Components/common/conditional';
import { InlineFontFace, PreloadFontLinks } from 'Components/common/font';

import {
	getCriticalCSSFileForPath,
	initCriticalPath,
	isCriticalEnabledPath,
	isCriticalPath,
} from 'Utils/criticalCssUtils';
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
	NEWRELIC_RUM_CONFIG,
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
			const isCritical = isCriticalPath(ctx);
			const isCriticalEnabledForPath = isCriticalEnabledPath(pathname);
			let stylesElement;

			if (isCriticalEnabledForPath) {
				if (isCritical) {
					// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
					initCriticalPath(res);
					const criticalCSSString =
						getCriticalCSSFileForPath(pathname);
					stylesElement = (
						<>
							{initialProps.styles}
							<style
								id='critical-style'
								dangerouslySetInnerHTML={{
									__html:
										deviceType === DEVICE_TYPE.DESKTOP
											? criticalCSSString.desktop
											: criticalCSSString.mobile,
								}}
							/>
							{sheet.getStyleElement()}
							{getReactNativeWebStyleElement()}
							{getBreakpointResponsiveStyleElement()}
						</>
					);
				} else {
					stylesElement = (
						<>
							{initialProps.styles}
							{sheet.getStyleElement()}
							{getReactNativeWebStyleElement()}
							{getBreakpointResponsiveStyleElement()}
						</>
					);
				}
			} else {
				stylesElement = (
					<>
						{initialProps.styles}
						<style
							dangerouslySetInnerHTML={{
								__html:
									deviceType === DEVICE_TYPE.DESKTOP
										? desktopCss
										: mobileCss,
							}}
						/>
						{sheet.getStyleElement()}
						{getReactNativeWebStyleElement()}
						{getBreakpointResponsiveStyleElement()}
					</>
				);
			}

			return {
				...initialProps,
				host,
				favicon,
				deviceType,
				lang: lang || 'en',
				styles: stylesElement,
				isCritical,
				isCriticalEnabledForPath,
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
			// @ts-expect-error TS(2339): Property 'deviceType' does not exist on type 'Read... Remove this comment to see the full error message
			deviceType,
			// @ts-expect-error TS(2339): Property 'isCritical' does not exist on type 'Read... Remove this comment to see the full error message
			isCritical,
			// @ts-expect-error TS(2339): Property 'isCriticalEnabledForPath' does not exist... Remove this comment to see the full error message
			isCriticalEnabledForPath,
		} = this.props;
		const isWhitelabelHost = isWhitelabel({ host });
		const isMobile = deviceType !== DEVICE_TYPE.DESKTOP;
		const textDirection = RTL_LANGUAGE_CODES.includes(lang) ? 'rtl' : 'ltr';

		return (
			<Html dir={textDirection} lang={getSEOLanguageLabel(lang)}>
				<Head prefix='og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# product: http://ogp.me/ns/product#'>
					<meta charSet='UTF-8' />
					<link rel='alternate' href={APP_DEEP_LINKS.ANDROID} />
					<link rel='alternate' href={APP_DEEP_LINKS.IOS} />
					{isProductionEnvironment()
						? newRelicPerformanceMonitoring(
								NEWRELIC_RUM_CONFIG.PRODUCTION,
						  )
						: null}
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
					{!isCritical && isCriticalEnabledForPath ? (
						<link
							rel='stylesheet'
							href={`/static/css/${
								isMobile ? 'mobileStyles' : 'desktopStyles'
							}.css`}
						/>
					) : null}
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
					<script
						id='appSchemaMetaData'
						type='application/ld+json'
						dangerouslySetInnerHTML={{
							__html: JSON.stringify(getSchemaMetaData(pathname)),
						}}
					/>
					<Script
						id='gtm-data'
						strategy='beforeInteractive'
					>{`var dataLayer = dataLayer || [];`}</Script>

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
