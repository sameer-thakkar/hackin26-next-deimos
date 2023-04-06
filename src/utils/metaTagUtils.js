import { RichText } from 'prismic-reactjs';

import embedStructuredData from 'Components/common/embedStructuredData';

import {
	getBreadcrumbsForCollectionPage,
	getBreadCrumbsForFilterViewPage,
} from 'Utils/collectionsUtils';
import { sanitiseURLProtocol } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCategoryInfo, getProductCard } from 'Utils/stateUtils';
import {
	getApiString,
	getBaseUrl,
	getHostName,
	getSEOLanguageLabel,
	isHomePageUrl,
} from 'Utils/urlUtils';

import {
	FILTER_VIEW_PAGE_TYPE,
	SEO_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';
import { ORGANIZATION, WEBSITE } from 'Constants/schema';

import { getDecodedUrlSlugs } from './gen';

export const getHrefLangTags = path => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${
				lang.toLowerCase() !== 'en' ? `/${lang}` : ``
			}${path}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}${path}`,
	});
	return tags;
};

export const getSchemaMetaData = pathname => {
	const org = {
		'@context': 'http://www.schema.org',
		'@type': 'Organization',
		name: ORGANIZATION.NAME,
		url: ORGANIZATION.URL,
		logo: ORGANIZATION.LOGO,
		image: ORGANIZATION.IMAGE,
		description: ORGANIZATION.DESCRIPTION,
		address: {
			'@type': 'PostalAddress',
			streetAddress: ORGANIZATION.ADDRESS.STREET_ADDRESS,
			addressLocality: ORGANIZATION.ADDRESS.ADDRESS_LOCALITY,
			addressRegion: ORGANIZATION.ADDRESS.ADDRESS_REGION,
			postalCode: ORGANIZATION.ADDRESS.POSTAL_CODE,
			addressCountry: ORGANIZATION.ADDRESS.ADDRESS_COUNTRY,
		},
		email: ORGANIZATION.EMAIL,
		telephone: ORGANIZATION.CONTACT_POINT.TELEPHONE,
		sameAs: ORGANIZATION.SAME_AS,
	};
	const website = {
		'@context': 'http://www.schema.org',
		'@type': 'WebSite',
		name: WEBSITE.NAME,
		url: WEBSITE.URL,
	};
	if (isHomePageUrl(pathname)) {
		website.potentialAction = {
			'@type': 'SearchAction',
			target: WEBSITE.POTENTIAL_ACTION.TARGET,
			'query-input': WEBSITE.POTENTIAL_ACTION.QUERY_INPUT,
		};
		return [org, website];
	}
	return [website];
};

export const getListPageScriptMeta = ({
	store,
	lang = 'en',
	listPageInfo,
	pageType,
}) => {
	let state = store.getState();
	const cities = state.productList;
	const apiLang = getApiString(lang);
	let itemList = {
		'@context': 'http://www.schema.org',
		'@type': 'ItemList',
		itemListElement: [],
	};
	Object.keys(cities).forEach(city => {
		Object.keys(cities[city]).forEach(listSelectorId => {
			let productIdList = cities[city][listSelectorId]['productIdList'];
			itemList.numberOfItems = productIdList.length;
			productIdList.map((productId, index) => {
				itemList.itemListElement.push({
					'@type': 'ListItem',
					position: index + 1,
					url: getProductCard(state, productId).urlSlugs[apiLang],
				});
			});
		});
	});
	const city = state?.city;
	const currentCityCode = city?.currentCityCode;
	const breadcrumbData = {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
	};
	if (currentCityCode) {
		let breadcrumbs = {};
		const currentCity = city.citiesMap[currentCityCode];
		const {
			id: cityId,
			displayName: cityDisplayName,
			cityCode,
		} = currentCity;
		const cityUrlSlugs = getDecodedUrlSlugs(currentCity.urlSlugs);
		switch (pageType) {
			case FILTER_VIEW_PAGE_TYPE.CATEGORY:
			case FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY:
			case FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE: {
				const { categoryId, name, heading } = listPageInfo ?? {};
				const {
					displayName: categoryDisplayName,
					urlSlugs: categoryUrlSlugs,
					heading: categoryHeading,
				} = categoryId ? getCategoryInfo(state, categoryId) : {};
				breadcrumbs = getBreadCrumbsForFilterViewPage({
					lang,
					pageType,
					cityDisplayName,
					cityUrlSlugs,
					categoryId,
					cityId,
					categoryUrlSlugs,
					categoryDisplayName,
					cityCode,
					name,
					categoryHeading,
					heading,
				});
				break;
			}
			default: {
				breadcrumbs = getBreadcrumbsForCollectionPage({
					collection: listPageInfo,
					city: currentCity,
					lang,
				});
				break;
			}
		}
		const { linkTexts = [], linkUrls = [] } = breadcrumbs ?? {};
		breadcrumbData.itemListElement = linkTexts.map((_, index) => ({
			'@type': 'ListItem',
			name: linkTexts[index],
			position: index + 1,
			...(linkUrls[index] && {
				item: getHostName(linkUrls[index])
					? linkUrls[index]
					: `${getBaseUrl()}${linkUrls[index]}`,
			}),
		}));
	}
	const jsonLDData = [itemList];
	if (currentCityCode) jsonLDData.push(breadcrumbData);
	return embedStructuredData({
		id: 'productListPageSchemaScript',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(jsonLDData),
	});
};

export const getCollectionRatingsScriptMeta = ({ collection }) => {
	const {
		id,
		displayName,
		heroImageUrl,
		cardImageUrl,
		metaDescription,
		ratingsInfo,
		startingPrice,
	} = collection;
	const { ratingsCount, averageRating } = ratingsInfo ?? {};
	const { listingPrice, currency } = startingPrice ?? {};
	const itemList = {
		'@context': 'https://schema.org/',
		'@type': 'Product',
		name: displayName,
		image: [
			sanitiseURLProtocol(heroImageUrl) ||
				sanitiseURLProtocol(cardImageUrl),
		],
		description: metaDescription,
		sku: String(id),
		productID: String(id),
		aggregateRating: {
			'@type': 'AggregateRating',
			ratingValue: averageRating.toPrecision(2),
			bestRating: 5,
			ratingCount: ratingsCount,
		},
		offers: {
			'@type': 'AggregateOffer',
			availability: 'https://schema.org/InStock',
			lowPrice: String(listingPrice),
			priceCurrency: currency,
		},
	};
	return embedStructuredData({
		id: 'collectionRatingsSchemaScript',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(itemList),
	});
};

export const getFaqSlicesScriptMeta = ({ slices }) => {
	const faqItems = slices.reduce(
		(acc, slice) => acc.concat(slice?.items ?? []),
		[],
	);
	const itemList = {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: faqItems.map(item => ({
			'@type': 'Question',
			name: item?.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: RichText.asText(item?.answer),
			},
		})),
	};
	return embedStructuredData({
		id: 'faqSlicesMetadataScript',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(itemList),
	});
};

export const getBannerImage = ({
	imageUrl,
	width,
	desktopImageHeight,
	mobileImageHeight,
}) => {
	if (!width || !desktopImageHeight || !mobileImageHeight || !imageUrl)
		return {};
	const isDesktop = PlatformUtils.isDesktop();
	const height = isDesktop ? desktopImageHeight : mobileImageHeight;
	return {
		imageUrl: sanitiseURLProtocol(
			imageUrl,
			`auto=compress&w=${width}&h=${height}&fit=min`,
		),
		width,
		height,
	};
};

export const getTwitterCardAndOGImageMetaTags = ({ imageData, title, url }) => {
	return [
		`<meta property="twitter:image" content="${imageData.imageUrl}"/>`,
		`<meta property="twitter:card" content="summary_large_image"/>`,
		`<meta property="twitter:title" content="${title ?? 'Headout'}"/>`,
		`<meta property="twitter:site" content="@headout"/>`,
		`<meta property="og:image:type" content="${url}"/>`,
		`<meta property="og:image:url" content="${imageData.imageUrl}"/>`,
		`<meta property="og:image:secure_url" content="${imageData.imageUrl}"/>`,
		`<meta property="og:image:width" content="${imageData.width}"/>`,
		`<meta property="og:image:height" content="${imageData.height}"/>`,
		`<meta property="og:image:alt" content="${title}"/>`,
		`<meta property="og:image" content="${imageData.imageUrl}"/>`,
	];
};
