import React from 'react';
import Head from 'next/head';
import stringToReactElement from 'htmr';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getBannerImage,
	getTwitterCardAndOGImageMetaTags,
} from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getHost } from 'Utils/stateUtils';
import {
	getWhitelistedCanonicalQueryParams,
	replaceTestingEnvURLwithProductionURL,
} from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
	HEADOUT_DOMAIN,
} from 'Constants/constants';

const HelmetUtilities = (props: any) => {
	const {
		metaDescription: tempMetaDescription,
		isNoIndex,
		title: tempTitle,
		metaTags,
		canonicalUrl: canonicalUrlFromServer,
		scripts = [],
		currentUrl = '',
		host,
		metaDescriptionTags,
		metaTagString,
		children,
		removeCanonical = false,
		pageNo,
		pageSortingParams,
		isNoIndexFollow = false,
		openGraphImageParamters = {
			imageData: {},
		},
		nextUrl,
		prevUrl,
		heroImagePreloadUrls = [],
		heroVideoPreloadUrls = [],
	} = props;

	const intl = useIntlAdapter();

	const isNotHOMainDomain = host !== HEADOUT_DOMAIN;

	const canonicalUrl = React.useMemo(() => {
		// this updates canonical URL on client side route change (usually for filters/sort/pagination)
		const queryParams =
			getWhitelistedCanonicalQueryParams(pageSortingParams);
		if (queryParams) {
			const [url] = canonicalUrlFromServer?.split?.('?') ?? [];
			return `${url}${queryParams}`;
		}

		return canonicalUrlFromServer;
	}, [pageSortingParams, canonicalUrlFromServer]);

	const title = pageNo
		? `${tempTitle}${intl.formatMessage('PAGE_NO_META', pageNo)}`
		: tempTitle;
	const metaDescription = pageNo
		? `${tempMetaDescription}${intl.formatMessage('PAGE_NO_META', pageNo)}`
		: tempMetaDescription;

	const getMetaRobotsContent = () => {
		switch (true) {
			case isNotHOMainDomain:
				return 'noindex, nofollow';
			case isNoIndex && isNoIndexFollow:
				return 'noindex, follow';
			case isNoIndex:
				return 'noindex';
			default:
				return 'index, follow';
		}
	};

	const getOGImageAndTwitterCardMetaString = () => {
		const { imageData, title, url } = openGraphImageParamters;
		const isDesktop = PlatformUtils.isDesktop();
		let cardImageData = imageData;
		if (!imageData?.imageUrl)
			cardImageData = getBannerImage({
				imageUrl: isDesktop
					? BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP[0]
					: BANNER_IMAGE_URLS_CITY_PAGE_MOBILE[0],
				width: 768,
				desktopImageHeight: 319,
				mobileImageHeight: 895,
			});
		const cardTitle = title ?? tempTitle;
		const cardURL = url ?? currentUrl;
		const tags = getTwitterCardAndOGImageMetaTags({
			imageData: cardImageData,
			title: cardTitle?.replaceAll('"', "'"),
			url: cardURL,
		});
		return tags.reduce((tag, allTags) => `${allTags} \n ${tag}`, '');
	};

	const finalCanonicalUrl =
		canonicalUrl && !isNotHOMainDomain
			? replaceTestingEnvURLwithProductionURL(canonicalUrl)
			: !removeCanonical && !isNotHOMainDomain
			? replaceTestingEnvURLwithProductionURL(currentUrl)
			: null;

	return (
		<Head>
			{heroImagePreloadUrls?.map((url: string) => (
				<link
					key={url}
					rel='preload'
					as='image'
					href={url}
					fetchPriority='high'
				/>
			))}
			{heroVideoPreloadUrls?.map((url: string) => (
				<link
					key={url}
					rel='preload'
					as='video'
					href={url}
					type='video/mp4'
				/>
			))}
			<title translate='no'>{title || 'Headout'}</title>
			{nextUrl ? <link rel='next' href={nextUrl} /> : null}
			{prevUrl ? <link rel='prev' href={prevUrl} /> : null}
			{metaDescriptionTags
				? metaDescriptionTags.map((item: any, index: any) => (
						<meta key={index} {...item} />
				  ))
				: null}
			{metaDescription ? (
				<meta name='description' content={metaDescription} />
			) : null}
			{<meta name='robots' content={getMetaRobotsContent()} />}
			{finalCanonicalUrl && (
				<link rel='canonical' href={finalCanonicalUrl} />
			)}
			{metaTags
				? metaTags.map((item: any) => {
						/* Workaround to prevent `&` in query params encoded to `&amp;` */
						/* TODO: replace the `head` tag with `Fragment/RawHTML` 
                once this gets implemented by react team: https://github.com/reactjs/rfcs/pull/129 */
						if (item.hreflang && item.href.indexOf('&') > 0)
							return (
								<head
									dangerouslySetInnerHTML={{
										__html: `<link rel="${item.rel}" hreflang="${item.hreflang}" href="${item.href}"/>`,
									}}
								/>
							);
						return <link key={item.hreflang} {...item} />;
				  })
				: null}
			{scripts?.length &&
				scripts.map((script: any) => (
					<script key={script?.id} {...script} />
				))}
			{stringToReactElement(getOGImageAndTwitterCardMetaString())}
			{metaTagString ? stringToReactElement(metaTagString) : null}
			{children}
		</Head>
	);
};

const mapStateToProps = (state: any) => ({
	host: getHost(state),
});

const ConnectedHelmetUtilities = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	return <HelmetUtilities {...ownProps} {...stateProps} />;
};

export default ConnectedHelmetUtilities;
