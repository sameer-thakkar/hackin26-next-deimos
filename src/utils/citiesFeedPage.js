/* Utilities */
import { getApiString, getBaseUrl, getSEOLanguageLabel } from 'Utils/urlUtils';
import { getLocalizedMetaTags } from 'Utils/localizationUtils';
import { sanitiseURLProtocol } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';

/* Constants */
import {
	SEO_INDEXABLE_LANGUAGE_CODES,
	BANNERS_PLATFORM,
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
} from 'Constants/constants';

const getCityDisplayName = ({ store }) => {
	const currentCityCode = store.getState()?.city?.currentCityCode;
	return store.getState()?.city?.citiesMap?.[currentCityCode]?.displayName;
};

const getTitle = ({ store, lang }) =>
	getLocalizedMetaTags(lang, 'CITIES_FEED.TITLE')(
		getCityDisplayName({ store }),
		new Date().getFullYear(),
	);

const getMetaDescription = ({ store, lang }) =>
	getLocalizedMetaTags(
		lang,
		'CITIES_FEED.DESCRIPTION',
	)(getCityDisplayName({ store }));

const getCanonicalUrl = ({ store, lang }) => {
	const currentCityCode = store.getState()?.city?.currentCityCode;
	const apiLang = getApiString(lang);
	return store.getState()?.city?.citiesMap?.[currentCityCode]?.urlSlugs?.[
		apiLang
	];
};

const getOGimage = ({ store }) => {
	const state = store.getState();
	const cityCode = state?.city?.currentCityCode;
	const platform = PlatformUtils.isDesktop()
		? BANNERS_PLATFORM.DESKTOP
		: BANNERS_PLATFORM.MOBILE;

	let image =
		platform === BANNERS_PLATFORM.DESKTOP
			? BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP[0]
			: BANNER_IMAGE_URLS_CITY_PAGE_MOBILE[0];

	const banners =
		state?.banners?.[cityCode]?.[`platform=${platform}`]?.bannersList;
	if (banners?.length) image = banners[0].imageUrl;

	const width = 768;
	const height = platform === BANNERS_PLATFORM.DESKTOP ? 319 : 895;

	const defaultImageUrl = sanitiseURLProtocol(
		image,
		`auto=compress&w=${width}&h=${height}&fit=min`,
	);
	return defaultImageUrl;
};

const getMetaTagString = ({ store, lang }) => {
	const imageUrl = getOGimage({ store });
	const tags = [];
	if (imageUrl) {
		tags.push(
			`<meta property="twitter:image" content="${imageUrl}"/>`,
			`<meta property="og:image:url" content="${imageUrl}"/>`,
			`<meta property="og:image:secure_url" content="${imageUrl}"/>`,
			`<meta property="og:image:width" content="768"/>`,
			`<meta property="og:image:height" content="480"/>`,
			`<meta property="og:image:alt" content="${getTitle({
				store,
				lang,
			})}"/>`,
		);
	}
	return tags.reduce((tag, allTags) => `${allTags} \n ${tag}`, '');
};

const getMetaTags = ({ store }) => {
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

export {
	getTitle,
	getMetaDescription,
	getCanonicalUrl,
	getMetaTags,
	getMetaTagString,
};
