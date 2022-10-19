import React from 'react';
import * as Sentry from '@sentry/nextjs';
import Document, { Head, Html, Main, NextScript } from 'next/document';
import { ServerStyleSheet } from 'styled-components';
import {
	APP_DEEP_LINKS,
	DEVICE_TYPE,
	NEWRELIC_RUM_CONFIG,
	RTL_LANGUAGE_CODES,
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
import { AmpAnalytics } from 'Components/common/documentHead';
import ampTourCss from '!!raw-loader!../src/css/amp/tour.min.css';
import ampCollectionCss from '!!raw-loader!../src/css/amp/collection.min.css';
import ampCategoryCss from '!!raw-loader!../src/css/amp/category.min.css';
import desktopCss from '!!raw-loader!../public/static/css/desktopStyles.css';
import mobileCss from '!!raw-loader!../public/static/css/mobileStyles.css';
import { getSEOLanguageLabel, isAmpUrl } from 'Utils/urlUtils';
import {
	getCriticalCSSFileForPath,
	initCriticalPath,
	isCriticalEnabledPath,
	isCriticalPath,
} from 'Utils/criticalCssUtils';
import { getSchemaMetaData } from 'Utils/metaTagUtils';
import { isProductionEnvironment } from 'Utils/envUtils';
import Conditional from 'Components/common/conditional';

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

/**
 * TODO: Remove the inlines styles once fonts face are added to critical css files.
 * Run critical css generation post font preloading deployment
 *
 * @returns {JSX.Element}
 * @constructor
 */
const InlineFontFace = () => {
	return (
		<style>
			{`@font-face{font-family:halyard-display;src:url("https://use.typekit.net/af/165087/00000000000000007735adc0/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n5&v=3") format("woff2"),url("https://use.typekit.net/af/165087/00000000000000007735adc0/30/d?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n5&v=3") format("woff"),url("https://use.typekit.net/af/165087/00000000000000007735adc0/30/a?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n5&v=3") format("opentype");font-display:swap;font-style:normal;font-weight:500;font-stretch:normal}@font-face{font-family:halyard-text;src:url("https://use.typekit.net/af/e40556/00000000000000007735adbc/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n3&v=3") format("woff2"),url("https://use.typekit.net/af/e40556/00000000000000007735adbc/30/d?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n3&v=3") format("woff"),url("https://use.typekit.net/af/e40556/00000000000000007735adbc/30/a?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n3&v=3") format("opentype");font-display:swap;font-style:normal;font-weight:300;font-stretch:normal}@font-face{font-family:halyard-text;src:url("https://use.typekit.net/af/06aac1/00000000000000007735adbe/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=i3&v=3") format("woff2"),url("https://use.typekit.net/af/06aac1/00000000000000007735adbe/30/d?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=i3&v=3") format("woff"),url("https://use.typekit.net/af/06aac1/00000000000000007735adbe/30/a?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=i3&v=3") format("opentype");font-display:swap;font-style:italic;font-weight:300;font-stretch:normal}@font-face{font-family:halyard-text;src:url("https://use.typekit.net/af/a7393c/00000000000000007735adc2/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n4&v=3") format("woff2"),url("https://use.typekit.net/af/a7393c/00000000000000007735adc2/30/d?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n4&v=3") format("woff"),url("https://use.typekit.net/af/a7393c/00000000000000007735adc2/30/a?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n4&v=3") format("opentype");font-display:swap;font-style:normal;font-weight:400;font-stretch:normal}@font-face{font-family:halyard-text;src:url("https://use.typekit.net/af/7c9acc/00000000000000007735adc8/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n5&v=3") format("woff2"),url("https://use.typekit.net/af/7c9acc/00000000000000007735adc8/30/d?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n5&v=3") format("woff"),url("https://use.typekit.net/af/7c9acc/00000000000000007735adc8/30/a?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n5&v=3") format("opentype");font-display:swap;font-style:normal;font-weight:500;font-stretch:normal}`}
		</style>
	);
};

const FontLinks = () => {
	return (
		<React.Fragment>
			{/* halyard-display */}
			<link
				rel='preload'
				type='font/woff2'
				crossOrigin='anonymous'
				as='font'
				href='https://use.typekit.net/af/165087/00000000000000007735adc0/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n5&v=3'
			/>
			{/* halyard-text variants below */}
			<link
				rel='preload'
				type='font/woff2'
				crossOrigin='anonymous'
				as='font'
				href='https://use.typekit.net/af/e40556/00000000000000007735adbc/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n3&v=3'
			/>
			<link
				rel='preload'
				type='font/woff2'
				crossOrigin='anonymous'
				as='font'
				href='https://use.typekit.net/af/06aac1/00000000000000007735adbe/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=i3&v=3'
			/>
			<link
				rel='preload'
				type='font/woff2'
				crossOrigin='anonymous'
				as='font'
				href='https://use.typekit.net/af/a7393c/00000000000000007735adc2/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n4&v=3'
			/>
			<link
				rel='preload'
				type='font/woff2'
				crossOrigin='anonymous'
				as='font'
				href='https://use.typekit.net/af/7c9acc/00000000000000007735adc8/30/l?primer=f592e0a4b9356877842506ce344308576437e4f677d7c9b78ca2162e6cad991a&fvd=n5&v=3'
			/>
		</React.Fragment>
	);
};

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
			const favicon = getConfigs(store.getState())?.faviconUrl;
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
				isCritical,
				isCriticalEnabledForPath,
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
			favicon,
			lang,
			isAmp,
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
					{isProductionEnvironment() && !isAmp
						? newRelicPerformanceMonitoring(
								NEWRELIC_RUM_CONFIG.PRODUCTION,
						  )
						: null}
					<link
						rel='preconnect dns-prefetch'
						href='//cdn-imgix.headout.com'
					/>
					<FontLinks />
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
					{!isCritical && isCriticalEnabledForPath && !isAmp ? (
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
					<AmpAnalytics host={host} />
					<Main />
					<NextScript />
				</body>
			</Html>
		);
	}
}

export default MyDocument;
