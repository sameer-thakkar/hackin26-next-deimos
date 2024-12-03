import { cookies, headers } from 'next/headers';
import Script from 'next/script';
import { getDomainFromHost, isWhitelabel } from 'app/src/utils/host';
import { getFaviconUrl, getSEOLanguageLabel } from 'app/src/utils/url';

import { initializeNoScriptGTM } from 'Server/initializeTrackingScripts';

import { InlineFontFace, PreloadFontLinks } from 'Components/common/font';
import Notifications from 'Components/common/notify';

import RootProvider from 'State/providers/rootProvider';
import { checkIfDesktop } from 'ServerUtils/headers';
import {
	getFBAppId,
	getFBPageId,
	getGoogleAppClientId,
	getGTMAuth,
	getGTMKey,
	getGTMPreview,
} from 'Utils/keyUtils';

import {
	APP_DEEP_LINKS,
	COOKIE,
	DEFAULT_LANG,
	DEVICE_TYPE,
	RTL_LANGUAGE_CODES,
} from 'Constants/constants';

import '../styles/globals.css';

import { fetchDomainConfig } from './src/api/domain';
import ClientSdks from './src/containers/common/ClientSdks';

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const headersList = headers();
	const pageCookies = cookies();

	const host = headersList.get('host') as string;
	const { faviconUrl } = await fetchDomainConfig({
		domain: getDomainFromHost(host),
	});
	const isDesktop = checkIfDesktop();
	const cookieLang =
		pageCookies.get(COOKIE.CONTENT_LANG)?.value || DEFAULT_LANG;

	const isWhiteLabel = isWhitelabel({ host });
	const textDirection = RTL_LANGUAGE_CODES.includes(cookieLang)
		? 'rtl'
		: 'ltr';

	return (
		<html lang={getSEOLanguageLabel(cookieLang)} dir={textDirection}>
			<head>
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
				<link
					rel='preconnect dns-prefetch'
					href='//cdn-imgix.headout.com'
				/>
				<link
					rel='preconnect dns-prefetch'
					href='//cdn-imgix-open.headout.com'
				/>
				<link
					rel='preconnect dns-prefetch'
					href={process.env.NEXT_PUBLIC_ASSETS_CDN_BASE_URL}
				/>
				<link
					rel='preconnect dns-prefetch'
					href='//cdn-s3.headout.com'
				/>
				<link rel='preconnect dns-prefetch' href='//api.headout.com' />
				<link
					rel='preconnect dns-prefetch'
					href='//api-ho.headout.com'
				/>
				<link
					rel='preconnect dns-prefetch'
					href='//search.headout.com'
				/>
				{faviconUrl && (
					<>
						<link rel='apple-touch-icon' href={faviconUrl} />
						<link rel='icon' href={faviconUrl} />
					</>
				)}
				{(!isWhitelabel || !faviconUrl) && (
					<>
						<link
							rel='apple-touch-icon'
							type='image/png'
							href={getFaviconUrl('192x192')}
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
				{!isDesktop && (
					<meta
						name='viewport'
						content='initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0,width=device-width,user-scalable=no'
					/>
				)}
				{isWhiteLabel && (
					<>
						<meta
							name='apple-mobile-web-app-title'
							content='Headout'
						/>
						<meta name='application-name' content='Headout' />
						<meta
							name='p:domain_verify'
							content='a1b5af3919ef488eb7350f0e7a28d1cd'
						/>
						<meta
							property='fb:app_id'
							content={`${getFBAppId()}`}
						/>
						<meta
							property='fb:pages'
							content={`${getFBPageId()}`}
						/>
					</>
				)}
				<meta name='theme-color' content='#ffffff' />
				<meta
					name='google-signin-client_id'
					content={`${getGoogleAppClientId()}`}
				/>
				<link
					rel='search'
					href='/static/json/opensearch.xml'
					type='application/opensearchdescription+xml'
					title='headout.com'
				/>
				<PreloadFontLinks />
				<InlineFontFace />
				{initializeNoScriptGTM(
					getGTMKey(DEVICE_TYPE.COMMON),
					getGTMAuth(),
					getGTMPreview(),
				)}
				<Script
					id='gtm-data'
					strategy='beforeInteractive'
				>{`var dataLayer = dataLayer || [];`}</Script>
			</head>
			<body>
				<RootProvider>
					<ClientSdks host={host} />
					{children}
					<Notifications isDesktop={isDesktop} />
				</RootProvider>
			</body>
		</html>
	);
}
