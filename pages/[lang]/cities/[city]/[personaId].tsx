import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';
import { css } from '@headout/pixie/css';

import withPageError from 'HOC/withPageError';

import FilterBox from 'Containers/common/personaAffinity/filterBox';
import Header from 'Containers/common/personaAffinity/header';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import Heading from 'Components/common/heading';
import HowHOWorksCarouselSlice from 'Components/common/howHOWorksCarouselSlice';
import LazyComponent from 'Components/common/lazyComponent';
import RenderOneOf from 'Components/common/renderOneOf';
import { SpaceBlock } from 'Components/common/spaceBlock';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import NearByCitiesCarousel from 'Components/desktop/nearByCitiesCarousel';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { removeCategoryDefaultParamsKeys } from 'Utils/categoryUtils';
import { getCityUrlAsPath, getGlobalPageUrlAsPath } from 'Utils/cityUtils';
import { getSanitizedCityName } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getBannerImage, getListPageScriptMeta } from 'Utils/metaTagUtils';
import { getLangAlternateTags, isNoIndex } from 'Utils/seoUtils';
import {
	getPersonaByCityAndId,
	getPersonaReviews,
	getProductListByPersona,
} from 'Utils/stateUtils';
import {
	addFilterAndSortingKeys,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
	normalizeUrl,
} from 'Utils/urlUtils';
import { getZState } from 'Utils/zustandUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { wrapper } from 'Store/configureStore';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import { fetchCategoriesByPersona, fetchPersonasByCity } from 'Thunks/persona';
import { fetchProductListByPersonaId } from 'Thunks/productList';
import { fetchReviewsByPersona } from 'Thunks/review';
import { changePage } from 'Actions/page';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PERSONA_PAGE,
} from 'Constants/analytics';
import {
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
	CURRENT_PAGE_URL,
	DEVICE_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	PERSONA_PAGE_SECTIONS,
} from 'Constants/constants';

const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "reviewSection" */ 'Components/common/reviewSection'
		),
);
const HorizontalCityCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: "HorizontalCityCardList" */ 'Components/mobile/horizontalCityCardList'
		),
);

const DownloadAppSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "downloadAppSection" */
			'Components/common/downloadAppSection'
		),
);
const WhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: "WhyHeadoutStrip" */
			'Components/mobile/whyHeadoutStrip'
		),
);

const PersonaPageComponentsWrapper = styled.div`
	margin: auto auto 3.75rem;
	max-width: 75rem;
	width: 100%;

	@media (max-width: 768px) {
		margin: 0;

		.feed-section-header-title {
			margin: 0 1rem 1.5rem;
		}
	}
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	margin: 1.5rem auto 0;

	@media (max-width: 768px) {
		margin: 1.5rem 0;
		padding-left: 1rem;
	}
`;

type TPersonaPageProps = {
	cityCode: string;
	error?: any;
	statusCode?: number;
	personaId: number;
	isDesktop?: boolean;
	lang: string;
	helmetFunctions: any;
	nearByCityCodes: any;
	citiesMap: any;
	location: object;
	paginationParams: string;
};

const PersonaPage = ({
	cityCode,
	isDesktop,
	lang,
	helmetFunctions,
	nearByCityCodes,
	citiesMap: cities,
	personaId,
	location,
	paginationParams,
}: TPersonaPageProps) => {
	const intl = useIntlAdapter();
	const currentCity = useZStore(getZCurrentCity);
	const currentCityCode = useZStore(getZCurrentCityCode);
	const { currentPersonaName, shouldShowReviewSection, currentPersonaType } =
		useAppSelector(state => {
			const {
				displayName: currentPersonaName,
				name: currentPersonaType,
			} = getPersonaByCityAndId(
				state,
				currentCityCode || '',
				personaId,
			) ?? {
				displayName: '',
				name: '',
			};

			const shouldShowReviewSection =
				(getPersonaReviews(state, currentCityCode!, personaId)?.reviews
					.length ?? 0) >= 4;

			return {
				currentPersonaType,
				currentPersonaName,
				shouldShowReviewSection,
			};
		});
	const currentCityName = currentCity?.displayName ?? '';
	const cityUrlSlugs = currentCity?.urlSlugs;

	const linkTexts = [
		intl.t('BREADCRUMB_HOME'),
		intl.formatMessage('THINGS_TO_DO_IN_CITY', currentCityName),
		currentPersonaName,
	];
	const linkUrls = [
		getGlobalPageUrlAsPath({ lang }),
		getCityUrlAsPath({ urlSlugs: cityUrlSlugs, lang }),
		CURRENT_PAGE_URL,
	];

	useEffect(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.PERSONA.PAGE_VIEWED,
			[ANALYTICS_PROPERTIES.PERSONA_TYPE]: currentPersonaType,
		});
	}, [currentPersonaType]);

	const breadcrumbs = (
		<BreadCrumbContainer>
			<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
		</BreadCrumbContainer>
	);

	return (
		<>
			<HelmetUtilities {...helmetFunctions} />
			<Conditional if={isDesktop}>{breadcrumbs}</Conditional>
			<Header currentPersonaId={personaId} />
			<SpaceBlock space={isDesktop ? 5.3 : 3.2} />
			<FilterBox
				currentPersonaId={personaId}
				location={location}
				paginationParams={paginationParams}
			/>
			<Conditional if={shouldShowReviewSection}>
				<ReviewSection
					city={cityCode}
					lang={lang}
					isMobile={!isDesktop}
					persona={personaId}
					overrideStyles={{
						root: css.raw({
							'@media (max-width: 768px)': {
								marginTop: '0',
							},
						}),
					}}
				/>
			</Conditional>
			<ThingsToDoSection
				cityDisplayName={currentCityName}
				cityCode={cityCode}
				lang={lang}
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.PERSONA.SECTION_VIEWED,
					PERSONA_PAGE.BROWSE_BY_THEMES,
					4,
				)}
				showStarredCategories
				isMobile={!isDesktop}
				mwebPagePadding='16px'
			/>
			<PersonaPageComponentsWrapper>
				<RenderOneOf
					positionalConditions={[Boolean(isDesktop), !isDesktop]}
				>
					<>
						<SpaceBlock space={6} />
						<NearByCitiesCarousel
							onScrollIntoView={trackSectionViews(
								ANALYTICS_EVENTS.PERSONA.SECTION_VIEWED,
								PERSONA_PAGE.NEARBY_CITIES,
								5,
							)}
						/>
					</>
					<>
						<TrackScrollIntoView
							callback={trackSectionViews(
								ANALYTICS_EVENTS.PERSONA.SECTION_VIEWED,
								PERSONA_PAGE.NEARBY_CITIES,
								5,
							)}
						>
							<Heading className='feed-elements-heading core-section-header-container'>
								<FeedSectionHeader
									title={intl.t('NEARBY_CITIES_TO_EXPLORE')}
									headingType='h2'
								/>
							</Heading>
						</TrackScrollIntoView>
						<HorizontalCityCardList
							paramLang={lang}
							cityCodes={nearByCityCodes}
							citiesMap={cities}
							// @ts-expect-error TS(2322): Type '{ paramLang: any; cityCodes: any; citiesMap:... Remove this comment to see the full error message
							imageInView={4}
							showViewAll={true}
							showChevron={true}
							isNearbyCities
						/>
					</>
				</RenderOneOf>
			</PersonaPageComponentsWrapper>
			<Conditional if={lang === 'en'}>
				<Conditional if={!isDesktop}>
					<SpaceBlock space={3} />
				</Conditional>
				<HowHOWorksCarouselSlice
					isMobile={!isDesktop}
					sectionViewedEvent={ANALYTICS_EVENTS.PERSONA.SECTION_VIEWED}
				/>
				<Conditional if={!isDesktop}>
					<SpaceBlock space={3} />
				</Conditional>
			</Conditional>
			<Conditional if={!isDesktop}>{breadcrumbs}</Conditional>
			<Conditional if={!isDesktop}>
				<LazyComponent>
					<DownloadAppSection />
				</LazyComponent>
				<LazyComponent>
					<WhyHeadoutStrip />
				</LazyComponent>
			</Conditional>
		</>
	);
};

const getPaginationParams = ({ query, id, type }: any) => {
	const { limit, offset, categories, subCategories } = query;
	return getStringifiedQueryFromObject({
		limit,
		offset,
		categories,
		subCategories,
		personaAffinityId: id,
		type,
	});
};

const getOGImage = (
	store: any,
	isDesktop: boolean,
	persona: number,
	cityCode: string,
) => {
	const state = store.getState();

	const imageUrl =
		getPersonaByCityAndId(state, cityCode, persona)?.image?.url ??
		(isDesktop
			? BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP[0]
			: BANNER_IMAGE_URLS_CITY_PAGE_MOBILE[0]);

	return getBannerImage({
		imageUrl,
		width: 768,
		desktopImageHeight: 319,
		mobileImageHeight: 895,
	});
};

const getOGImageParams = ({
	store,
	url,
	isDesktop,
	persona,
	title,
	cityCode,
}: any) => {
	const imageData = getOGImage(store, isDesktop, persona, cityCode);
	const params: any = { title, url };
	if (imageData?.imageUrl) {
		params.imageData = imageData;
	}
	return params;
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { zStore } = context;
		const { query, req } = ctx;
		const { city, personaId, categories, subCategories, offset, limit } =
			query;
		const lang = context.lang;
		const asPath = context.asPath;
		const pathname = context.pathname;

		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const { href } = location;
		const currentUrlPath = asPath.split('?')[0];
		const currentUrl = req ? getCurrentUrl(req) : '';
		const apiLang = getApiString(lang) || getApiString(DEFAULT_LANGUAGE);
		const currentCityCode = getSanitizedCityName(city);
		const cityCode = getApiString(query.city);

		const isBot = context.isUABot;
		const categoryList =
			categories?.split(',').map((c: string) => Number(c)) ?? [];
		const decodedSubCategories = decodeURIComponent(subCategories);
		const subCategoryList =
			decodedSubCategories
				?.split(',')
				.map((c: string) => Number(c))
				.filter((c: number) => !isNaN(c)) || [];
		const newLimit = limit
			? limit
			: isBot
			? 2 * NEXT_NEW_PRODUCTS_PAGINATION
			: NEXT_NEW_PRODUCTS_PAGINATION;

		let zustandState = getZState(zStore);
		await loadCommonData(context, store, {
			skipCookieCityHydration: true,
		});

		const pagePromises = [
			store.dispatch(fetchPersonasByCity({ city: currentCityCode })),
			store.dispatch(changePage(PAGE_TYPE.PERSONA)),
			Promise.resolve(
				zustandState?.changeCity?.({
					cityCode: currentCityCode,
					language: lang,
					context: ctx,
				}),
			),
			store.dispatch(
				fetchProductListByPersonaId({
					city: currentCityCode,
					personaAffinityId: Number(personaId),
					categories: categoryList,
					subCategories: subCategoryList,
					offset,
					limit: newLimit,
				}),
			),
			store.dispatch(
				fetchCategoriesByPersona({
					personaAffinityId: personaId,
					city: currentCityCode,
				}),
			),
			store.dispatch(
				fetchCategoriesByCityCode({
					cityCode: currentCityCode,
					lang,
				}),
			),
			store.dispatch(
				fetchCollections({
					cityCode: currentCityCode,
					personaAffinityId: Number(personaId),
					lang,
					limit: 10,
				}),
			),
			Promise.resolve(
				zustandState?.loadNearByCitiesByCity?.({
					cityCode: currentCityCode,
					language: lang,
				}),
			),
			store.dispatch(
				fetchReviewsByPersona({
					city: currentCityCode,
					personaAffinityId: Number(personaId),
					limit: 8,
				}),
			),
		];

		await Promise.all(pagePromises);

		const common = getCommonProps(context);

		// City check after loadCommonData — the cities map is now fully populated
		const initialCitiesMap = getZCitiesMap(zustandState);
		const personaDetailLoaded = zustandState?.cityDetailLoaded?.[cityCode];
		if (!initialCitiesMap?.[cityCode] || !personaDetailLoaded) {
			await zustandState?.loadCityDetail?.({
				cityCode,
				language: lang,
			});
		}
		zustandState = getZState(zStore);
		const citiesMap = getZCitiesMap(zustandState);
		if (!citiesMap?.[cityCode]) {
			return { notFound: true as const };
		}
		const { noIndex: isCurrentCityNoIndex } = citiesMap[cityCode] || {};

		const state = store.getState();
		const persona = getPersonaByCityAndId(
			state,
			currentCityCode,
			Number(personaId),
		);
		if (!persona) return { notFound: true as const };
		const { urlSlugs, noIndex, metaTitle, metaDescription } = persona;
		const deviceType = context.deviceType;
		const correctLangUrl = urlSlugs[apiLang];

		if (correctLangUrl && currentUrlPath !== correctLangUrl) {
			const normalizedCurrentPath = normalizeUrl(currentUrlPath);
			const normalizedCorrectUrl = normalizeUrl(correctLangUrl);

			if (normalizedCurrentPath !== normalizedCorrectUrl) {
				return {
					redirect: {
						destination: `${correctLangUrl}${location.search}`,
						permanent: true,
					},
				};
			}
		}

		const paginationParams = getPaginationParams({
			query,
			id: personaId,
			type: PERSONA_PAGE_SECTIONS.PRODUCT_CARDS,
		});

		const minimumNumberOfProducts =
			getProductListByPersona(
				store.getState(),
				currentCityCode,
				Number(personaId),
			)?.productIdList?.length ?? 0;

		const isDesktop = deviceType === DEVICE_TYPE.DESKTOP;

		const pageSortingParams = getStringifiedQueryFromObject(
			addFilterAndSortingKeys(query),
		);

		return {
			props: {
				...getAppCommonPageProps(common),
				params: query,
				paginationParams,
				location,
				cityCode,
				personaId: Number(personaId),
				lang,
				isDesktop,
				citiesMap,
				nearByCityCodes:
					zStore?.getState?.()?.nearByCities?.[currentCityCode] || [],
				helmetFunctions: {
					title: metaTitle,
					canonicalUrl: getLocalizedSelfCanonicalUrl(lang, href),
					metaDescription,
					openGraphImageParamters: getOGImageParams({
						store,
						title: metaTitle,
						url: currentUrl,
						isDesktop,
						persona: Number(personaId),
						cityCode: currentCityCode,
					}),
					metaTags: getLangAlternateTags({
						urlSlugs,
						lang,
						queryParamsString: getStringifiedQueryFromObject(
							removeCategoryDefaultParamsKeys(query),
						),
					}),
					currentUrl,
					isNoIndex: isNoIndex({
						isCityNoIndex: isCurrentCityNoIndex,
						noIndexTag: noIndex || minimumNumberOfProducts === 0,
					}),
					scripts: [
						getListPageScriptMeta({
							store,
							zState: zStore?.getState?.(),
							params: query,
							pageType: FILTER_VIEW_PAGE_TYPE.PERSONA,
							messages: common.messages,
							listPageInfo: persona,
						}),
					],
					pageSortingParams,
				},
			},
		};
	},
);

export default withPageError(PersonaPage);
