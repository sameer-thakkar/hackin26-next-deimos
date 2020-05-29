import React from 'react';
import Document, { Html, Head, Main, NextScript } from 'next/document';
import { DEVICE_TYPE, APP_DEEP_LINKS } from 'Constants/constants';
import PlatformUtils from 'Utils/platformUtils';
import KeyUtils from 'Utils/keyUtils';
import { getFaviconUrl } from 'Constants/logo';
import {
	initializeAmplitude,
	initializeGTM,
	initializeNoScriptGTM,
} from 'Server/initializeTrackingScripts';
import { isWhitelabel } from 'Utils/hostUtils';
import StateUtils from 'Utils/stateUtils';
import schemaMetaData from 'Constants/schema';

class MyDocument extends Document {
	static async getInitialProps(ctx) {
		const { store, req } = ctx;
		const userAgent = req ? req.headers['user-agent'] : navigator.userAgent;
		const deviceType = PlatformUtils.deviceType(userAgent);
		const host = StateUtils.getHost(store.getState());
		const initialProps = await Document.getInitialProps(ctx);
		return { ...initialProps, host, deviceType };
	}

	render() {
		const { host, deviceType } = this.props;
		const externalGTMKey = KeyUtils.getExternalGTMKey(host);
		const isWhitelabelHost = isWhitelabel({ host });
		return (
			<Html>
				<Head prefix='og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# product: http://ogp.me/ns/product#'>
					<meta charSet='UTF-8' />
					<link rel='alternate' href={APP_DEEP_LINKS.ANDROID} />
					<link rel='alternate' href={APP_DEEP_LINKS.IOS} />
					{initializeGTM(
						KeyUtils.getGTMKey(DEVICE_TYPE.COMMON),
						KeyUtils.getGTMAuth(),
						KeyUtils.getGTMPreview(),
					)}
					{externalGTMKey ? initializeGTM(externalGTMKey) : null}
					{initializeAmplitude(KeyUtils.getAmplitudeKey())}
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
					<style>
						{`@font-face {
							font-family: 'Avenir';
							src: local('Avenir'),
							url('https://cdn-s3.headout.com/assets/fonts/avenir-roman.woff2')
							format('woff2'),
							url('https://cdn-s3.headout.com/assets/fonts/avenir-roman.woff')
							format('woff'),
							url('https://cdn-s3.headout.com/assets/fonts/avenir-roman.ttf')
							format('truetype'),
							url('https://cdn-s3.headout.com/assets/fonts/avenir-roman.eot?#iefix');
							font-weight: 400;
						}
						@font-face {
							font-family: 'Avenir';
							src: local('Avenir'),
							url('https://cdn-s3.headout.com/assets/fonts/avenir-black.woff2')
							format('woff2');
							font-weight: 600;
							font-display: swap;
						}
						@font-face {
							font-family: 'Graphik';
							src: local('Graphik'),
							url('https://cdn-s3.headout.com/assets/fonts/Graphik-Regular-Web.woff2')
							format('woff2'),
							url('https://cdn-s3.headout.com/assets/fonts/Graphik-Regular-Web.woff')
							format('woff'),
							url('https://cdn-s3.headout.com/assets/fonts/Graphik-Regular-Web.eot?#iefix');
							font-weight: 400;
						}
						@font-face {
							font-family: 'Graphik';
							src: url('https://cdn-s3.headout.com/assets/fonts/Graphik-Medium-Web.eot?#iefix');
							src: local('Graphik'),
							url('https://cdn-s3.headout.com/assets/fonts/Graphik-Medium-Web.woff2')
							format('woff2'),
							url('https://cdn-s3.headout.com/assets/fonts/Graphik-Medium-Web.woff')
							format('woff'),
							url('https://cdn-s3.headout.com/assets/fonts/Graphik-Medium-Web.eot?#iefix')
							format('eot');
							font-weight: 500;
						}
						@font-face {
							font-family: 'Graphik';
							src: local('Graphik'),
							url('https://cdn-s3.headout.com/assets/fonts/Graphik-Semibold-Web.woff')
							format('woff');
							font-weight: 600;
						}`}
					</style>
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
					{isWhitelabelHost && getFaviconUrl({ host }) ? (
						<link
							rel='apple-touch-icon'
							type='image/png'
							href={getFaviconUrl({ host, size: 180 })}
							sizes='180x180'
						/>
					) : (
						<link
							rel='apple-touch-icon'
							sizes='180x180'
							href='/static/favicons/apple-touch-icon.png'
						/>
					)}
					{isWhitelabelHost && getFaviconUrl({ host }) ? (
						<link
							rel='icon'
							type='image/png'
							href={getFaviconUrl({ host, size: 32 })}
							sizes='32x32'
						/>
					) : (
						<link
							rel='icon'
							type='image/png'
							href='/static/favicons/favicon-32x32.png'
							sizes='32x32'
						/>
					)}
					{isWhitelabelHost && getFaviconUrl({ host }) ? (
						<link
							rel='icon'
							type='image/png'
							href={getFaviconUrl({ host, size: 16 })}
							sizes='16x16'
						/>
					) : (
						<link
							rel='icon'
							type='image/png'
							href='/static/favicons/favicon-16x16.png'
							sizes='16x16'
						/>
					)}
					{isWhitelabelHost && getFaviconUrl({ host }) ? (
						<link
							rel='shortcut icon'
							href={getFaviconUrl({ host, size: 16 })}
						/>
					) : (
						<link
							rel='shortcut icon'
							href='/static/favicons/favicon.ico'
						/>
					)}
					{/*{isWhitelabelHost ? null : (*/}
					{/*	<link*/}
					{/*		rel='manifest'*/}
					{/*		href='/static/json/manifest.json'*/}
					{/*	/>*/}
					{/*)}*/}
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
					{PlatformUtils.isDesktop() ? null : (
						<meta
							name='viewport'
							content='initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0,width=device-width,user-scalable=no'
						/>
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
							content={`${KeyUtils.getFBAppId()}`}
						/>
					)}
					{isWhitelabelHost ? null : (
						<meta
							property='fb:pages'
							content={`${KeyUtils.getFBPageId()}`}
						/>
					)}
					<meta
						name='google-signin-client_id'
						content={`${KeyUtils.getGoogleAppClientId()}`}
					/>
					<meta name='theme-color' content='#ffffff' />
					<link
						rel='search'
						href='/static/json/opensearch.xml'
						type='application/opensearchdescription+xml'
						title='headout.com'
					/>
					{initializeNoScriptGTM(
						KeyUtils.getGTMKey(DEVICE_TYPE.COMMON),
						KeyUtils.getGTMAuth(),
						KeyUtils.getGTMPreview(),
					)}
					<script
						id='appSchemaMetaData'
						type='application/ld+json'
						dangerouslySetInnerHTML={{
							__html: JSON.stringify(schemaMetaData),
						}}
					/>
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
