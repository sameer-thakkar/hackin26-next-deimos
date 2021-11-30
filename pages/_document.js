import React from 'react';
import * as Sentry from '@sentry/nextjs';
import Document, { Head, Html, Main, NextScript } from 'next/document';
import { ServerStyleSheet } from 'styled-components';
import {
	APP_DEEP_LINKS,
	DEVICE_TYPE,
	NEWRELIC_RUM_CONFIG,
} from 'Constants/constants';
import PlatformUtils from 'Utils/platformUtils';
import {
	getFBAppId,
	getFBPageId,
	getGoogleAppClientId,
	getGTMAuth,
	getGTMKey,
	getGTMPreview,
} from 'Utils/keyUtils';
import {
	initializeNoScriptGTM,
	newRelicPerformanceMonitoring,
} from 'Server/initializeTrackingScripts';
import { isWhitelabel } from 'Utils/hostUtils';
import { getConfigs, getHost } from 'Utils/stateUtils';
import DocumentHead, { AmpAnalytics } from 'Components/common/documentHead';
import ampTourCss from '!raw-loader!../src/css/amp/tour.min.css';
import ampCollectionCss from '!raw-loader!../src/css/amp/collection.min.css';
import ampCategoryCss from '!raw-loader!../src/css/amp/category.min.css';
import desktopCss from '!raw-loader!../public//static/css/desktopStyles.css';
import mobileCss from '!raw-loader!../public/static/css/mobileStyles.css';
import mobileCollectionsCriticalCSS from '!raw-loader!../public/static/css/critical/collections-mobile-critical-styles.css';
import desktopCollectionsCriticalCSS from '!raw-loader!../public/static/css/critical/collections-desktop-critical-styles.css';
import { getSEOLanguageLabel, isAmpUrl } from 'Utils/urlUtils';
import {
	isCriticalPath,
	initCriticalPath,
	isCriticalEnabledPath,
} from 'Utils/criticalCssUtils';
import { getSchemaMetaData } from 'Utils/metaTagUtils';
import { isProductionEnvironment } from 'Utils/envUtils';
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
		try {
			ctx.renderPage = () =>
				originalRenderPage({
					enhanceApp: App => props =>
						sheet.collectStyles(<App {...props} />),
				});
			const deviceType = PlatformUtils.cdnDetectDevice(req);
			const host = getHost(store.getState());
			const favicon = getConfigs(store.getState()).getIn(['faviconUrl']);
			const initialProps = await Document.getInitialProps(ctx);

			const isAmp = isAmpUrl(query);
			const isCritical = isCriticalPath(ctx);
			const isCriticalEnabledForPath = isCriticalEnabledPath(pathname);
			let stylesElement;
			if (isAmp) {
				let pathName;
				let ampCss;
				if (lang) {
					pathName = pathname.split('/')[2];
				} else {
					pathName = pathname.split('/')[1];
				}
				switch (pathName) {
					case 'collection':
						ampCss = ampCollectionCss;
						break;
					case 'tour':
						ampCss = ampTourCss;
						break;
					case 'category':
						ampCss = ampCategoryCss;
						break;
					case 'subcategory':
						ampCss = ampCategoryCss;
						break;
				}
				stylesElement = (
					<>
						{initialProps.styles}
						<style
							dangerouslySetInnerHTML={{
								__html: ampCss,
							}}
						/>
						{JSON.parse(
							JSON.stringify(sheet.getStyleElement()).replace(
								/\s?!important/g,
								'',
							),
						)}
					</>
				);
			} else {
				if (isCriticalEnabledForPath) {
					if (isCritical) {
						initCriticalPath(res);
						stylesElement = (
							<>
								{initialProps.styles}
								<style
									id='critical-style'
									dangerouslySetInnerHTML={{
										__html:
											deviceType === DEVICE_TYPE.DESKTOP
												? desktopCollectionsCriticalCSS
												: mobileCollectionsCriticalCSS,
									}}
								/>
								{sheet.getStyleElement()}
							</>
						);
					} else {
						stylesElement = (
							<>
								{initialProps.styles}
								{sheet.getStyleElement()}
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
						</>
					);
				}
			}

			return {
				...initialProps,
				host,
				favicon,
				deviceType,
				lang: lang || 'en',
				styles: stylesElement,
				isCritical: isCritical,
				isCriticalEnabledForPath: isCriticalEnabledForPath,
				isAmp,
				pathname,
			};
		} finally {
			sheet.seal();
		}
	}

	render() {
		const {
			host,
			deviceType,
			favicon,
			lang,
			isCritical,
			isCriticalEnabledForPath,
			isAmp,
			pathname,
		} = this.props;
		const isWhitelabelHost = isWhitelabel({ host });
		return (
			<Html lang={getSEOLanguageLabel(lang)}>
				<Head prefix='og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# product: http://ogp.me/ns/product#'>
					<meta charSet='UTF-8' />
					<link rel='alternate' href={APP_DEEP_LINKS.ANDROID} />
					<link rel='alternate' href={APP_DEEP_LINKS.IOS} />
					{isProductionEnvironment() && !isAmp
						? newRelicPerformanceMonitoring(
								NEWRELIC_RUM_CONFIG.PRODUCTION,
						  )
						: null}
					{(() => {
						if (!isAmp && !isCritical && isCriticalEnabledForPath) {
							if (this.props.deviceType === DEVICE_TYPE.MOBILE)
								return (
									<link
										rel='stylesheet'
										href='/static/css/mobileStyles.css'
									/>
								);
							else
								return (
									<link
										rel='stylesheet'
										href='/static/css/desktopStyles.css'
									/>
								);
						}
					})()}
					<DocumentHead host={host} deviceType={deviceType} />
					<link
						rel='preconnect dns-prefetch'
						href='//cdn-imgix.headout.com'
					/>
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
					<link rel='preconnect' href='https://use.typekit.net' />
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
					<link
						rel='icon'
						href='/static/favicons/favicon-dynamic.svg'
						sizes='192x192'
					/>
					<link rel='shortcut icon' href={favicon} />
					{isWhitelabelHost ? null : (
						<link
							rel='mask-icon'
							href='/static/favicons/safari-pinned-tab.svg'
							color='#5bbad5'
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

					<link
						rel='stylesheet'
						href='https://use.typekit.net/uet6lwb.css'
					/>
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
				</Head>
				<body>
					<AmpAnalytics host={host} />
					<Main />
					<NextScript />
				</body>
			</Html>
		);
	}
}

export default MyDocument;
