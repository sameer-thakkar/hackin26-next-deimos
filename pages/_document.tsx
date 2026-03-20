import React from 'react';
import { AppRegistry } from 'react-native';
import Document, { Head, Html, Main, NextScript } from 'next/document';
import Script from 'next/script';
/* eslint-disable-next-line no-restricted-imports */
import { ServerStyleSheet } from 'styled-components';

import { initializeNoScriptGTM } from 'Server/initializeTrackingScripts';

import Conditional from 'Components/common/conditional';
import { InlineFontFace, PreloadFontLinks } from 'Components/common/font';

import { sendException } from 'Utils/coralogix/log';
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
import { getHost } from 'Utils/stateUtils';
import {
	getFaviconUrl,
	getSEOLanguageLabel,
	getWhiteLabelFaviconUrl,
} from 'Utils/urlUtils';

import {
	APP_DEEP_LINKS,
	DEVICE_TYPE,
	RTL_LANGUAGE_CODES,
} from 'Constants/constants';

process.on('unhandledRejection', unhandledRejection => {
	// eslint-disable-next-line no-console
	console.log({ unhandledRejection });
	sendException({
		exception: unhandledRejection,
		title: 'UNHANDLED_REJECTION_SERVER',
		metaData: unhandledRejection,
		methodName: '_document',
	});
});

process.on('uncaughtException', uncaughtException => {
	// eslint-disable-next-line no-console
	console.log({ uncaughtException });
	sendException({
		exception: uncaughtException,
		title: 'UNCAUGHT_EXCEPTION_SERVER',
		metaData: uncaughtException,
		methodName: '_document',
	});
});

class MyDocument extends Document {
	static async getInitialProps(ctx: any) {
		const { store, req, query, pathname } = ctx;
		const { lang, enableReactGrab } = query;
		const isServer = !!req;
		// Only import dd-trace on server-side to avoid client bundle bloat
		const tracer = isServer ? require('dd-trace') : null;
		// Get the active span (automatic HTTP request trace) to attach our custom spans to it
		const activeSpan = tracer ? tracer.scope().active() : null;
		const parentSpan = tracer
			? tracer.startSpan('_document_getInitialProps', {
					childOf: activeSpan,
			  })
			: null;

		const sheet = new ServerStyleSheet();
		const originalRenderPage = ctx.renderPage;

		// RNW SSR Styling
		const appName = 'Headout';
		AppRegistry.registerComponent(appName, () => Main);
		const { getStyleElement: getReactNativeWebStyleElement } = (
			AppRegistry as any
		).getApplication(appName);

		try {
			const renderPageSpan = parentSpan
				? tracer.startSpan('render_page_with_styles', {
						childOf: parentSpan,
				  })
				: null;
			ctx.renderPage = () =>
				originalRenderPage({
					enhanceApp: (App: any) => (props: any) =>
						sheet.collectStyles(<App {...props} />),
				});
			const deviceType = PlatformUtils.cdnDetectDevice(req);
			const host = getHost(store.getState());
			const favicon = getWhiteLabelFaviconUrl(48); // Default favicon for whitelabels/MBs
			const initialProps = await Document.getInitialProps(ctx);
			renderPageSpan?.finish();

			const gatherStylesSpan = parentSpan
				? tracer.startSpan('gather_style_elements', {
						childOf: parentSpan,
				  })
				: null;
			let stylesElement = (
				<>
					{initialProps.styles}
					{sheet.getStyleElement()}
					{getReactNativeWebStyleElement()}
				</>
			);
			gatherStylesSpan?.finish();

			return {
				...initialProps,
				host,
				favicon,
				deviceType,
				lang: lang || 'en',
				styles: stylesElement,
				pathname,
				enableReactGrab: enableReactGrab === 'true',
			};
		} finally {
			sheet.seal();
			parentSpan?.finish();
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
			// @ts-expect-error TS(2339): Property 'enableReactGrab' does not exist on type ... Remove this comment to see the full error message
			enableReactGrab,
		} = this.props;
		const isWhitelabelHost = isWhitelabel({ host });
		const textDirection = RTL_LANGUAGE_CODES.includes(lang) ? 'rtl' : 'ltr';

		return (
			<Html dir={textDirection} lang={getSEOLanguageLabel(lang)}>
				<Head prefix='og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# product: http://ogp.me/ns/product#'>
					<meta charSet='UTF-8' />
					{process.env.NEXT_PUBLIC_ENABLE_REACT_SCAN === 'true' && (
						<Script
							src='https://unpkg.com/react-scan/dist/auto.global.js'
							strategy='beforeInteractive'
						/>
					)}
					<link rel='alternate' href={APP_DEEP_LINKS.ANDROID} />
					<link rel='alternate' href={APP_DEEP_LINKS.IOS} />
					<link
						rel='preconnect'
						href='https://use.typekit.net'
						crossOrigin='anonymous'
					/>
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
						rel='preconnect dns-prefetch'
						href='//api-ho.headout.com'
					/>
					<link
						rel='preconnect dns-prefetch'
						href='//search.headout.com'
					/>
					{isWhitelabelHost && (
						<>
							<link
								rel='apple-touch-icon'
								href={favicon || getFaviconUrl('48x48')}
							/>
							<link
								rel='icon'
								href={favicon || getFaviconUrl('48x48')}
							/>
						</>
					)}
					{!isWhitelabelHost && (
						<>
							<link
								rel='apple-touch-icon'
								type='image/png'
								href={getFaviconUrl('1024x1024')}
								sizes='1024x1024'
							/>
							<link
								rel='apple-touch-icon'
								type='image/png'
								href={getFaviconUrl('512x512')}
								sizes='512x512'
							/>
							<link
								rel='apple-touch-icon'
								type='image/png'
								href={getFaviconUrl('384x384')}
								sizes='384x384'
							/>
							<link
								rel='apple-touch-icon'
								type='image/png'
								href={getFaviconUrl('180x180')}
								sizes='180x180'
							/>
							<link
								rel='icon'
								type='image/png'
								href={getFaviconUrl('192x192')}
								sizes='192x192'
							/>
							<link
								rel='icon'
								type='image/png'
								href={getFaviconUrl('96x96')}
								sizes='96x96'
							/>
							<link
								rel='icon'
								type='image/png'
								href={getFaviconUrl('64x64')}
								sizes='64x64'
							/>
							<link
								rel='icon'
								type='image/png'
								href={getFaviconUrl('48x48')}
								sizes='48x48'
							/>
							<link
								rel='icon'
								type='image/png'
								href={getFaviconUrl('32x32')}
								sizes='32x32'
							/>
							<link
								rel='icon'
								type='image/png'
								href={getFaviconUrl('16x16')}
								sizes='16x16'
							/>
						</>
					)}
					{PlatformUtils.isDesktop() ? null : (
						<meta
							name='viewport'
							content='initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0,width=device-width,user-scalable=no,viewport-fit=cover'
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
					{process.env.NEXT_PUBLIC_NODE_ENV !== 'production' &&
						enableReactGrab && (
							<Script
								src='//unpkg.com/react-grab/dist/index.global.js'
								strategy='beforeInteractive'
							/>
						)}
				</Head>
				<body>
					<Main />
					<NextScript />
					<div id='review-media-gallery' />
					{/* To put over header */}
					<div
						id='itinerary-swipesheet'
						style={{ zIndex: 100002, position: 'relative' }}
					/>
				</body>
			</Html>
		);
	}
}

export default MyDocument;
