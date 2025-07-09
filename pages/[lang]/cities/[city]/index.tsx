import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Error from 'pages/_error';

import { renderError } from 'Server/errors';

import { BrandLoader } from 'Components/common/brandLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getOGImageParams,
	getTitle,
} from 'Utils/citiesFeedPage';
import { shouldShowRevampedCityPage as shouldShowRevampedCityPageFn } from 'Utils/cityUtils';
import { getSanitizedCityName } from 'Utils/gen';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import { getFaqSlicesScriptMeta } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getPrismicSlicesFromApi } from 'Utils/prismicUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCitiesMap,
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
	getCurrentCity,
	getCurrentLanguageCode,
	getDeviceType,
	getHost,
} from 'Utils/stateUtils';
import {
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	normalizeUrl,
} from 'Utils/urlUtils';

import { fetchCityBanners } from 'Thunks/banner';
import { fetchBlogPosts } from 'Thunks/blogs';
import {
	fetchCategoriesByCityCode,
	fetchCategoryFeed,
} from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import { fetchCollections } from 'Thunks/collections';
import { fetchCollectionsByCityCode } from 'Thunks/collectionsList';
import { fetchPersonasByCity } from 'Thunks/persona';
import {
	fetchProductCardsByCityCode,
	fetchProductCardsByCollectionId,
	fetchProductList,
} from 'Thunks/productList';
import { fetchReviewsByCity } from 'Thunks/review';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import {
	BANNERS_PLATFORM,
	CITIES,
	CITY_FILTER_TYPE,
	CITY_PAGE_APIS_INITIAL_OFFSET,
	DEVICE_TYPE,
	DUBAI_FOOD_TOURS_COLLECTION,
	LFC_SLICE_TYPES,
	NEW_CITY_LAYOUT_VALID_CITY_LANGUAGE_MAP,
	NEW_EXPERIENCES_CARD_COUNT,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
	SEARCH_ENTITY_TYPE,
	SORT_TYPE,
	TOFU_CITY_PAGE_COLLECTIONS_DATA,
	TOFU_EXPERIENCES_COLLECTIONS,
	TOP_ATTRACTIONS_COUNT,
	TOP_EXPERIENCES_COUNT,
	TOP_OFFERS_COUNT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const CitiesFeedPageDesktop = dynamic(
	() => import('Containers/desktop/citiesFeedPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const CitiesFeedPageMobile = dynamic(
	() => import('Containers/mobile/citiesFeedPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CityPage = (props: any) => {
	const { error, statusCode } = props;
	const { prismicLongFormUID } = props;
	const { serverPrismicLongFormContent, ...pagePropsWithoutLFC } = props;
	const { currentCity, lang } = useSelector(state => ({
		currentCity: getCurrentCity(state),
		lang: getCurrentLanguageCode(state),
	}));

	const prismicLongFormContent = useCSRLongform(
		prismicLongFormUID,
		serverPrismicLongFormContent,
	);
	const componentProps = {
		...pagePropsWithoutLFC,
		prismicLongFormContent,
	};

	useEffect(() => {
		if (currentCity) {
			const { cityCode, imageUrl, displayName, country, urlSlugs } =
				currentCity;
			const countryDisplayName = country?.displayName;

			saveEntitiesToLocalStorage({
				key: RECENTLY_VIEWED_ENTITIES,
				value: {
					cityCode,
					imageUrl,
					searchType: SEARCH_ENTITY_TYPE.CITY,
					entityType: SEARCH_ENTITY_TYPE.CITY,
					displayName,
					cityDisplayName: displayName,
					countryDisplayName,
					cityPagePath: urlSlugs?.[lang ? lang.toUpperCase() : 'EN'],
				},
			});
		}
	}, [currentCity, lang]);

	if (error) return <Error statusCode={statusCode} />;

	return PlatformUtils.isDesktop() ? (
		<CitiesFeedPageDesktop {...componentProps} />
	) : (
		<CitiesFeedPageMobile {...componentProps} />
	);
};

CityPage.getInitialProps = async (ctx: any) => {
	const {
		store,
		query,
		req,
		res,
		asPath,
		pathname,
		localizedStrings,
		isBot,
	} = ctx;
	/* PrePush Server Functions */
	const citiesMap = getCitiesMap(store.getState());
	const cityCode = getApiString(query.city);
	const isServer = !!req;

	if (!citiesMap?.[cityCode]) {
		return renderError(res, 404);
	}

	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { city, lang, bypassCache = '' } = query;
	const currentUrlPath = asPath.split('?')[0];
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const apiLang = getApiString(lang);
	const correctLangUrl = citiesMap?.[cityCode]?.urlSlugs?.[apiLang];
	const { noIndex } = citiesMap?.[cityCode] || {};
	const deviceType = getDeviceType(store.getState());
	const host = getHost(store.getState());

	if (correctLangUrl && currentUrlPath !== correctLangUrl) {
		const normalizedCurrentPath = normalizeUrl(currentUrlPath);
		const normalizedCorrectUrl = normalizeUrl(correctLangUrl);

		if (normalizedCurrentPath !== normalizedCorrectUrl) {
			return redirectTo(res, `${correctLangUrl}${location.search}`, 301);
		}
	}

	/* PreRender Server Functions */
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	const currentCityCode = getSanitizedCityName(city);
	store.dispatch(changePage(PAGE_TYPE.CITY));
	store.dispatch(changeCity({ cityCode: currentCityCode, context: ctx }));

	const pagePromisesList = [
		store.dispatch(
			fetchCategoryFeed({
				cityCode: currentCityCode,
				lang,
			}),
		),
		store.dispatch(
			fetchCollections({
				cityCode: currentCityCode,
				lang,
				limit: 10,
			}),
		),
		store.dispatch(
			fetchCategoriesByCityCode({ cityCode: currentCityCode, lang }),
		),
		store.dispatch(
			fetchNearByCities({
				cityCode: currentCityCode,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: currentCityCode,
				params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				lang,
				req,
			}),
		),
		store.dispatch(
			fetchCityBanners({
				cityCode: currentCityCode,
				bannerPlatform:
					deviceType === DEVICE_TYPE.DESKTOP
						? BANNERS_PLATFORM.DESKTOP
						: BANNERS_PLATFORM.MOBILE,
			}),
		),
		store.dispatch(fetchBlogPosts({ city: currentCityCode })),
		store.dispatch(
			fetchReviewsByCity({
				city: currentCityCode,
				limit: 8,
			}),
		),
		store.dispatch(fetchPersonasByCity({ city: currentCityCode })),
	];

	const isRevampedCityPageBotFlow =
		isBot &&
		shouldShowRevampedCityPageFn({
			pageType: PAGE_TYPE.CITY,
			cityCode,
			paramLang: lang,
		});

	if (isRevampedCityPageBotFlow) {
		const customWidgets = TOFU_CITY_PAGE_COLLECTIONS_DATA.get(
			cityCode?.toUpperCase(),
		);

		customWidgets?.forEach(widget => {
			const { collectionId } = widget;

			pagePromisesList.push(
				store.dispatch(
					fetchProductCardsByCollectionId({
						collectionId,
						limit: TOFU_EXPERIENCES_COLLECTIONS.has(collectionId)
							? NEW_EXPERIENCES_CARD_COUNT
							: TOP_EXPERIENCES_COUNT,
						offset: CITY_PAGE_APIS_INITIAL_OFFSET,
						sortType: SORT_TYPE.POPULARITY,
					}),
				),
			);
		});

		pagePromisesList.push(
			store.dispatch(
				fetchProductCardsByCityCode({
					limit: TOP_EXPERIENCES_COUNT,
					offset: CITY_PAGE_APIS_INITIAL_OFFSET,
					cityCode: cityCode,
					sortType: SORT_TYPE.POPULARITY,
					filterType: CITY_FILTER_TYPE.COMBOS,
				}),
			),
		);

		pagePromisesList.push(
			store.dispatch(
				fetchProductCardsByCityCode({
					limit: TOP_OFFERS_COUNT,
					offset: CITY_PAGE_APIS_INITIAL_OFFSET,
					cityCode,
					filterType: CITY_FILTER_TYPE.CITY_TOP_OFFERS,
				}),
			),
		);

		if (cityCode === CITIES.DUBAI) {
			const collectionId = DUBAI_FOOD_TOURS_COLLECTION.collectionId;
			pagePromisesList.push(
				store.dispatch(
					fetchProductCardsByCollectionId({
						collectionId,
						limit: TOP_EXPERIENCES_COUNT,
						offset: CITY_PAGE_APIS_INITIAL_OFFSET,
						sortType: SORT_TYPE.POPULARITY,
					}),
				),
			);
		}
	}

	const validNewCityLayoutCities =
		NEW_CITY_LAYOUT_VALID_CITY_LANGUAGE_MAP?.[lang];
	const isValidNewLayoutCity = validNewCityLayoutCities?.includes(cityCode);

	if (isValidNewLayoutCity) {
		pagePromisesList.push(
			store.dispatch(
				fetchCollectionsByCityCode({
					limit: `${TOP_ATTRACTIONS_COUNT}`,
					offset: `${CITY_PAGE_APIS_INITIAL_OFFSET}`,
					cityCode,
				}),
			),
		);
	}

	const prismicLongFormUID = `city-${cityCode}`;
	if (isServer && isBot) {
		pagePromisesList.push(
			getPrismicSlicesFromApi({
				uid: prismicLongFormUID,
				lang,
				bypassCache,
				currentUrl,
				state: store.getState(),
			}),
		);
	}

	const promiseResponsesList = await Promise.all(pagePromisesList);

	if (isRevampedCityPageBotFlow) {
		const collectionIds = getCollectionCardIdsByCityCode(
			store.getState(),
			cityCode,
		);

		const collectionsArray = collectionIds.map((collectionId: any) =>
			getCollectionCardById(store.getState(), collectionId),
		);

		const filteredCollections = collectionsArray
			?.filter((collection: any) => !!collection?.subtext)
			?.slice(0, 10);

		const promises = filteredCollections.map((collection: any) =>
			store.dispatch(
				fetchProductCardsByCollectionId({
					collectionId: `${collection.id}`,
					limit: 4,
				}),
			),
		);

		await Promise.allSettled(promises);
	}

	const serverPrismicLongFormContent =
		promiseResponsesList.find(result => !!result?.slices) ?? {};
	const { slices } = serverPrismicLongFormContent;

	const faqSlices = slices?.length
		? slices.filter(
				({ slice_type }: any) => slice_type === LFC_SLICE_TYPES.FAQ_ROW,
		  )
		: [];

	return {
		params: query,
		cityCode,
		serverPrismicLongFormContent,
		prismicLongFormUID,
		helmetFunctions: {
			title: getTitle({ store, lang, host }),
			canonicalUrl: getCanonicalUrl({ store, lang }),
			metaDescription: getMetaDescription({ store, lang, host }),
			openGraphImageParamters: getOGImageParams({
				store,
				lang,
				url: currentUrl,
				host,
			}),
			metaTags: getMetaTags({ store }),
			currentUrl,
			isNoIndex: noIndex,
			scripts: [
				...(faqSlices.length
					? [getFaqSlicesScriptMeta({ slices: faqSlices })]
					: []),
			],
		},
	};
};

export default CityPage;
