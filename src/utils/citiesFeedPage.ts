import { getDecodedUrlSlugs } from 'Utils/gen';
import { getLocalizedMetaTags } from 'Utils/localizationUtils';
import { getBannerImage } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getApiString, getBaseUrl, getSEOLanguageLabel } from 'Utils/urlUtils';

import {
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
	BANNERS_PLATFORM,
	SEO_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';

const getCityDisplayName = ({ store }: any) => {
	const currentCityCode = store.getState()?.city?.currentCityCode;
	return store.getState()?.city?.citiesMap?.[currentCityCode]?.displayName;
};

const getTitle = ({ store, lang }: any) =>
	getLocalizedMetaTags(lang, 'CITIES_FEED.TITLE')(
		getCityDisplayName({ store }),
		new Date().getFullYear(),
	);

const getMetaDescription = ({ store, lang }: any) =>
	getLocalizedMetaTags(
		lang,
		'CITIES_FEED.DESCRIPTION',
	)(getCityDisplayName({ store }));

const getCanonicalUrl = ({ store, lang }: any) => {
	const currentCityCode = store.getState()?.city?.currentCityCode;
	const apiLang = getApiString(lang);
	return getDecodedUrlSlugs(
		store.getState()?.city?.citiesMap?.[currentCityCode]?.urlSlugs,
	)?.[apiLang];
};

const getMetaTags = ({ store }: any) => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${getCanonicalUrl({
				store,
				lang,
			})}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}${getCanonicalUrl({
			store,
			lang: 'en',
		})}`,
	});
	return tags;
};

const getOGimage = ({ store }: any) => {
	const state = store.getState();
	const cityCode = state?.city?.currentCityCode;
	const isDesktop = PlatformUtils.isDesktop();
	const platform = isDesktop
		? BANNERS_PLATFORM.DESKTOP
		: BANNERS_PLATFORM.MOBILE;

	let imageUrl;

	const banners =
		state?.banners?.[cityCode]?.[`platform=${platform}`]?.bannersList;
	if (banners?.length) imageUrl = banners[0].imageUrl;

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

const getOGImageParams = ({ store, lang, url }: any) => {
	const imageData = getOGimage({ store });
	const title = getTitle({
		store,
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
	getCityDisplayName,
	getMetaDescription,
	getMetaTags,
	getOGimage,
	getOGImageParams,
	getTitle,
};
