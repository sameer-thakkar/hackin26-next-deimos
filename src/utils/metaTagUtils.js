/* Constants */
import { SEO_INDEXABLE_LANGUAGE_CODES } from 'Constants/constants';
import { ORGANIZATION, WEBSITE } from 'Constants/schema';

/* Utils */
import {
	getBaseUrl,
	getSEOLanguageLabel,
	getApiString,
	isHomePageUrl,
} from 'Utils/urlUtils';
import { getProduct } from './stateUtils';
import { getCollectionUrlAsPath } from './collectionsUtils';

/* Components */
import embedStructuredData from 'Components/common/embedStructuredData';

/* Thunks */
import { fetchProduct } from 'Thunks/product';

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

export const getPaginatedPageAmpUrl = ({ search, href }) =>
	search == '' ? `${href}?amp=1` : '';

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

export const getListPageScriptMeta = async ({
	store,
	lang = 'en',
	listPageInfo,
}) => {
	let state = store.getState().toJS();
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
					url:
						state.productStore.byCardId[productId].urlSlugs[
							apiLang
						],
				});
			});
		});
	});
	const city = state.city;
	const currentCityCode = city.currentCityCode;
	const breadcrumbData = {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
	};
	if (currentCityCode) {
		const currentCity = city.citiesMap[currentCityCode];
		breadcrumbData.itemListElement = [
			{
				'@type': 'ListItem',
				position: 1,
				item: {
					'@id': `${getBaseUrl()}${
						currentCity.urlSlugs[getApiString(lang)]
					}`,
					name: currentCity.displayName,
					image: currentCity.imageUrl,
				},
			},
		];
		if (listPageInfo)
			breadcrumbData.itemListElement.push({
				'@type': 'ListItem',
				position: 2,
				item: {
					'@id': `${getBaseUrl()}${
						listPageInfo.urlSlugs[getApiString(lang)]
					}`,
					name: listPageInfo.displayName,
					image: listPageInfo.heroImageUrl,
				},
			});
	}
	const jsonLDData = [itemList];
	if (currentCityCode) jsonLDData.push(breadcrumbData);
	return embedStructuredData({
		id: 'productListPageSchemaScript',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(jsonLDData),
	});
};
