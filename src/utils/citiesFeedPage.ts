import {
	getCityByCode as getZCityByCode,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';

import { getLocalizedMetaTags } from 'Utils/localizationUtils';
import { getBannerImage } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getApiString, getBaseUrl, getSEOLanguageLabel } from 'Utils/urlUtils';

import {
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
	SEO_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';

const getCityDisplayName = ({ zStore }: any) => {
	const state = zStore.getState();
	const currentCityCode = getZCurrentCityCode(state as any);
	const currentCity = currentCityCode
		? getZCityByCode(state as any, currentCityCode)
		: undefined;
	return (currentCity ?? getZCurrentCity(state as any))?.displayName;
};

const getTitle = ({ zStore, lang }: any) =>
	getLocalizedMetaTags(lang, 'CITIES_FEED.TITLE')(
		getCityDisplayName({ zStore }),
		new Date().getFullYear(),
	);

const getMetaDescription = ({ zStore, lang }: any) =>
	getLocalizedMetaTags(
		lang,
		'CITIES_FEED.DESCRIPTION',
	)(getCityDisplayName({ zStore }));

const getCanonicalUrl = ({ zStore, lang }: any) => {
	const state = zStore.getState();
	const currentCityCode = getZCurrentCityCode(state as any);
	const currentCity = currentCityCode
		? getZCityByCode(state as any, currentCityCode)
		: undefined;
	const apiLang = getApiString(lang);
	return (currentCity ?? getZCurrentCity(state as any))?.urlSlugs?.[apiLang];
};

const getMetaTags = ({ zStore }: any) => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${getCanonicalUrl({
				zStore,
				lang,
			})}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}${getCanonicalUrl({
			zStore,
			lang: 'en',
		})}`,
	});
	return tags;
};

const getOGimage = ({ zStore }: any) => {
	const state = zStore.getState();
	const currentCityCode = getZCurrentCityCode(state as any);
	const currentCity = currentCityCode
		? getZCityByCode(state as any, currentCityCode)
		: undefined;
	const isDesktop = PlatformUtils.isDesktop();
	let imageUrl = (currentCity ?? getZCurrentCity(state as any))?.imageURL;

	if (!imageUrl) {
		imageUrl = isDesktop
			? BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP[0]
			: BANNER_IMAGE_URLS_CITY_PAGE_MOBILE[0];
	}

	return getBannerImage({
		imageUrl,
		width: 768,
		desktopImageHeight: 319,
		mobileImageHeight: 895,
	});
};

const getOGImageParams = ({ zStore, lang, url }: any) => {
	const imageData = getOGimage({ zStore });
	const title = getTitle({
		zStore,
		lang,
	});
	let params = {
		title,
		url,
	};
	if (imageData?.imageUrl) {
		(params as any).imageData = imageData;
	}

	return params;
};

export {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getOGImageParams,
	getTitle,
};
