/* eslint-disable import/namespace */
/* eslint-disable import/no-unresolved */
import React from 'react';
import { AppRegistry } from 'react-native';
import Document, { Head, Html, Main, NextScript } from 'next/document';
import desktopCss from '!!raw-loader!../public/static/css/desktopStyles.css';
import mobileCss from '!!raw-loader!../public/static/css/mobileStyles.css';
import * as Sentry from '@sentry/nextjs';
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
	Sentry.captureException(unhandledRejection);
});

process.on('uncaughtException', uncaughtException => {
	// eslint-disable-next-line no-console
	console.log({ uncaughtException });
	Sentry.captureException(uncaughtException);
});

class MyDocument extends Document {
	static async getInitialProps(ctx) {
		const { store, req, res, query, pathname } = ctx;
		const { lang } = query;
		const sheet = new ServerStyleSheet();
		const originalRenderPage = ctx.renderPage;

		// RNW SSR Styling
		const appName = 'Headout';
		AppRegistry.registerComponent(appName, () => Main);
		const { getStyleElement: getReactNativeWebStyleElement } =
			AppRegistry.getApplication(appName);

		try {
			ctx.renderPage = () =>
				originalRenderPage({
					enhanceApp: App => props =>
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
			host,
			favicon,
			lang,
			pathname,
			deviceType,
			isCritical,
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
					<PreloadFontLinks />
					<InlineFontFace />
					<link
						rel='preconnect dns-prefetch'
						href='//assets-web.headout.com'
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
							name='msapplication-config'
							content='/static/favicons/browserconfig.xml'
						/>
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
					<Conditional if={lang === 'ar'}>
						<link
							rel='preconnect'
							href='https://fonts.googleapis.com'
						/>
						<link
							rel='preconnect'
							href='https://fonts.gstatic.com'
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
