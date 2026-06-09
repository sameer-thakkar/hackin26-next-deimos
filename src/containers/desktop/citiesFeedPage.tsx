import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
	getNearByCitiesMap as getZNearByCitiesMap,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';
import { Masthead } from '@headout/espeon/components/Masthead';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HowHOWorksCarouselSlice from 'Components/common/howHOWorksCarouselSlice';
import LazyComponent from 'Components/common/lazyComponent';
import ProductCardList from 'Components/common/productCardList';
import { SectionsTabCarousel } from 'Components/common/sectionsTabCarousel';
import type { TSectionTabInfo } from 'Components/common/sectionsTabCarousel/types';
import NavigationButtons from 'Components/desktop/navigationButtons';
import PromoBannersSection from 'Components/desktop/promoBannersSection';
import { TopAttractionSectionContainer } from 'Components/desktop/topAttractionSection';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import {
	getTopProductIds,
	trackEvent,
	trackPageView,
	trackSectionViews,
} from 'Utils/analytics';
import { getGlobalPageUrlAsPath, getSectionTabInfos } from 'Utils/cityUtils';
import { createSanitisedIdentifer, isBlogSupportedLang } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	EMPTY_ARRAY,
	getAvailableProductIds,
	getBanners,
	getBlogsByCityCode,
	getCategoryFeedSections,
	getCurrentLanguageCode,
	getCurrentPage,
	getHost,
	getPersonas,
} from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import {
	getApiString,
	getCategoryParams,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setLazyOverride } from 'Thunks/app';
import { fetchCategoryFeed } from 'Thunks/categories';
import { fetchProductList } from 'Thunks/productList';
import { changePage } from 'Actions/page';
import { updateUserAttributes } from 'Actions/user';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
	HOME_PAGE,
} from 'Constants/analytics';
import {
	BANNERS_PLATFORM,
	CURRENT_PAGE_URL,
	DEFAULT_LANG,
	LANDING_PAGE_BANNER_TYPES,
	PAGE_TYPE,
	SORT_TYPE,
} from 'Constants/constants';

const BrandPositionCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: 'desktopCitiesBrandPositionCarousel' */ 'Components/common/BrandPositionCarousel'
		),
);

const BlogsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'blogsSection' */ 'Components/common/blogsSection'
		),
);

const Blocks = dynamic(
	() =>
		import(
			/* webpackChunkName: 'Blocks' */ 'Components/common/longformBlocks'
		),
);

const BreadCrumb = dynamic(
	() =>
		import(
			/* webpackChunkName: 'BreadCrumb' */ 'Components/common/breadCrumb'
		),
);
const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "reviewSection" */ 'Components/common/reviewSection'
		),
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'thingsToDoSection' */ 'Components/common/thingsToDoSection'
		),
);
const NearByCitiesCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: 'nearByCitiesCarousel' */ 'Components/desktop/nearByCitiesCarousel'
		),
);
const MustDoThingsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'MustDoThingsSection' */ 'Containers/common/mustDoThingsSection'
		),
);
const DownloadAppSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'downloadAppSection' */ 'Components/common/downloadAppSection'
		),
);
const ExpandedCategoryView = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ExpandedCategoryView' */ 'Components/desktop/expandedCategoryView'
		),
);
const TopAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "topAttractionSection" */ 'Components/desktop/topAttractionSection'
		),
);

const PersonaAffinityEntryBox = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PersonaAffinityEntryBox' */ 'Containers/common/personaAffinity/entryBox'
		),
);

const TopOffersSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'TopOffersSection' */ 'Components/desktop/topOffersSection'
		),
);

const CombosSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CombosSection' */ 'Components/desktop/combosSection'
		),
);

const CityPageContainer = styled.div`
	.top-attracions-section-wrapper {
		margin-top: 0;
	}

	.long-form-wrapper {
		padding-top: 0;
	}

	${TopAttractionSectionContainer} {
		padding: 2rem 0;
	}

	.core-column-container {
		margin: auto auto 3rem;
	}

	.top-experiences-container {
		margin-bottom: 2rem;
	}

	.cities-list-v2-scroll-wrapper {
		margin-bottom: 0;
	}
`;

export const SectionHeaderRightContainer = styled.div`
	display: flex;
	align-items: center;
`;

const RecentlyViewedProductList = dynamic(
	() => import('Components/desktop/recentlyViewedListWrapper'),
	{
		ssr: false,
	},
);

/* Styled Components */
const SpaceBlock = styled.div<{ space: number }>`
	height: ${({ space }) => space}rem;
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	margin: 5.25rem auto 2rem;
`;

const SectionContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	margin: 0 auto;
`;

const sendAnalyticsEvents = (availableRecommendedProductIds: any) => {
	const top10Products = getTopProductIds(availableRecommendedProductIds);
	trackPageView({
		pageType: PAGE_TYPE.CITY,
		...(Array.isArray(top10Products) &&
			top10Products.length && { 'Top 10 Products': top10Products }),
	});
};

const CitiesPageElements = ({
	recommendedProductIds,
	sendUserAttributes,
	availableRecommendedProductIds,
	cookies,
	cityDisplayName,
	headerImageUrl,
	headerVideoUrl,
	cityDescription,
	onCityChange,
	cityCode,
	location,
	lang,
	helmetFunctions,
	payloadLongFormContent,
	sections,
	onMountDispatch,
	pageType,
	blogPosts,
	shouldShowPersonaSection,
	onOverrideLazyload,
}: any) => {
	const intl = useIntlAdapter();
	const recommendedProductsCarouselRef = useRef<TSwiperRefActions>(null);
	const recommendedSwiperProps = useSwiperArrows();
	const { language } = useAppSelector(state => ({
		language: getCurrentLanguageCode(state),
	}));

	useEffect(() => {
		onMountDispatch({ cityCode, cookies, lang: language || DEFAULT_LANG });
	}, []);

	useEffect(() => {
		sendAnalyticsEvents(availableRecommendedProductIds);
		sendUserAttributes({ lastCityViewed: cityDisplayName });
	}, [recommendedProductIds, cityDisplayName]);

	useDidUpdateEffect(() => {
		onCityChange({
			cityCode,
			lang: language || DEFAULT_LANG,
		});
	}, [cityCode]);

	const { payloadData } = payloadLongFormContent || {};
	const payloadBlocks = payloadData?.data?.content?.blocks;

	const linkTexts = [
		intl.t('BREADCRUMB_HOME'),
		intl.formatMessage('THINGS_TO_DO_IN_CITY', cityDisplayName),
	];
	const linkUrls = [getGlobalPageUrlAsPath({ lang }), CURRENT_PAGE_URL];

	const sectionTabInfos = getSectionTabInfos(sections);

	const toursHref = `${lang && lang !== 'en' ? '/[lang]' : ''}/tours/[city]`;

	const toursLink = `${
		lang && lang !== 'en' ? `/${lang}` : ''
	}/tours/${getWebPathString(cityCode)}`;

	const topExperiencesHeading = intl.formatMessage(
		'CTP_CFP_TOP_EXP_IN_CITY.title',
		cityDisplayName,
	);

	const handleTopExperienceCarouselPrev = () => {
		recommendedProductsCarouselRef.current?.prevSlide();
		trackSwiperArrowClick('backward', topExperiencesHeading);
	};

	const handleTopExperienceCarouselNext = () => {
		recommendedProductsCarouselRef.current?.nextSlide();
		trackSwiperArrowClick('forward', topExperiencesHeading);
	};

	const trackSwiperArrowClick = (
		direction: 'forward' | 'backward',
		sectionTitle: string,
	) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]:
				capitalizeOnlyFirstLetter(direction),
			...(sectionTitle
				? { [ANALYTICS_PROPERTIES.SECTION]: sectionTitle }
				: {}),
		});
	};

	const trackCategoryTabClick = ({
		sectionTabInfo,
		index,
	}: {
		sectionTabInfo: TSectionTabInfo;
		index: number;
	}) => {
		const { title } = sectionTabInfo;
		trackEvent({
			eventName: ANALYTICS_EVENTS.CATEGORY_TAB_CLICKED,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: title,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};

	const handleTopExperiencesSeeAllClick = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.SEE_ALL_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION]: topExperiencesHeading,
		});
	}, [topExperiencesHeading]);

	// Determine header display name based on whether there's a video banner
	const headerDisplayName = intl.formatMessage(
		'BANNER_CITY.VIDEO_HEADING',
		cityDisplayName,
	);

	return (
		<CityPageContainer className='feed-wrapper'>
			<HelmetUtilities {...helmetFunctions} />
			<div className='feed-page-wrapper'>
				<Masthead
					headingText={headerDisplayName as string}
					descriptionText={
						cityDescription ||
						(intl.formatMessage(
							'THINGS_TO_DO_IN_CITY',
							cityDisplayName,
						) as string)
					}
					dataQAPrefix='qaid-city-header'
					badges={[]}
					bannerImageAlt={headerDisplayName as string}
					bannerImageURL={headerImageUrl}
					bannerVideoUrl={headerVideoUrl}
					isMobile={false}
					variant='cityPage'
				/>
				<div>
					<SpaceBlock space={4} />
					<RecentlyViewedProductList
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							HOME_PAGE.RECENTLY_VIEWED,
						)}
						title={intl.t('CONTINUE_BOOKING')}
						lang={lang}
					/>
					{availableRecommendedProductIds?.length > 0 ? (
						<div className='core-column-container top-experiences-container'>
							<FeedSectionHeader
								headingType={'h2'}
								title={topExperiencesHeading}
								onScrollIntoView={trackSectionViews(
									ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
									CITY_PAGE.TOP_EXPERIENCES,
								)}
							>
								<Conditional
									if={
										availableRecommendedProductIds.length >
										4
									}
								>
									<SectionHeaderRightContainer>
										<ViewAllLink
											href={toursHref}
											to={toursLink}
											onClick={
												handleTopExperiencesSeeAllClick
											}
										/>
										<NavigationButtons
											showLeftArrow={
												recommendedSwiperProps.showLeftArrow
											}
											showRightArrow={
												recommendedSwiperProps.showRightArrow
											}
											prevSlide={
												handleTopExperienceCarouselPrev
											}
											nextSlide={
												handleTopExperienceCarouselNext
											}
										/>
									</SectionHeaderRightContainer>
								</Conditional>
							</FeedSectionHeader>
							<ProductCardList
								productIds={availableRecommendedProductIds}
								showCityName={false}
								renderImagesInServer={true}
								productCarouselRef={
									recommendedProductsCarouselRef
								}
								onSlideChanged={
									recommendedSwiperProps.onSlideChanged
								}
								parentIdentifier={createSanitisedIdentifer(
									intl.getTemplate(
										'CTP_CFP_TOP_EXP_IN_CITY.title',
									),
								)}
							/>
						</div>
					) : null}
					<BrandPositionCarousel
						variant='cityPageDesktop'
						heading={intl.t('BRAND_POSITION.HEADING')}
					/>
					<Conditional if={!lang || lang === DEFAULT_LANG}>
						<div className='core-column-container'>
							<PromoBannersSection
								cityDisplayName={cityDisplayName}
							/>
						</div>
					</Conditional>
					<LazyComponent>
						<TopAttractionSection
							lang={lang}
							cityCode={cityCode}
							cityName={cityDisplayName}
							onScrollIntoView={trackSectionViews(
								ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
								CITY_PAGE.TOP_THINGS_TO_DO,
							)}
							attractionsCountLimit={15}
						/>
					</LazyComponent>
					<SpaceBlock space={2} />
					<LazyComponent>
						<TopOffersSection cityCode={cityCode} lang={lang} />
					</LazyComponent>
					<LazyComponent>
						<CombosSection cityCode={cityCode} lang={lang} />
					</LazyComponent>
					<Conditional if={shouldShowPersonaSection}>
						<LazyComponent>
							<PersonaAffinityEntryBox
								onScrollIntoView={trackSectionViews(
									ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
									CITY_PAGE.PERSONA_AFFINITY,
								)}
							/>
						</LazyComponent>
					</Conditional>
					<Conditional if={!lang || lang === DEFAULT_LANG}>
						<SpaceBlock space={3} />
						<HowHOWorksCarouselSlice
							sectionViewedEvent={
								ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED
							}
						/>
						<SpaceBlock space={2} />
					</Conditional>
					<Conditional if={sectionTabInfos?.length >= 4}>
						<SectionsTabCarousel
							sectionTabInfos={sectionTabInfos}
							onOverrideLazyload={onOverrideLazyload}
							onSectionTabClick={trackCategoryTabClick}
							topOffset={206}
							resetAtTop
						/>
					</Conditional>
					{sections.map((section: any, index: number) => (
						<LazyComponent
							key={section?.title}
							id={sectionTabInfos[index]?.lazyContainerId}
						>
							<div className='core-column-container'>
								<ExpandedCategoryView
									location={location}
									cityCode={cityCode}
									cityDisplayName={cityDisplayName}
									section={section}
									onScrollIntoView={trackSectionViews(
										ANALYTICS_EVENTS.CITY_PAGE
											.SECTION_VIEWED,
										section?.title,
									)}
									sectionIndex={index}
								/>
							</div>
						</LazyComponent>
					))}
				</div>
				<LazyComponent>
					<MustDoThingsSection
						cityName={cityDisplayName}
						cityCode={cityCode}
						lang={lang}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.MUST_DO_THINGS,
						)}
						cityCategoryRank={sectionTabInfos?.length + 1}
					/>
				</LazyComponent>

				<Conditional
					if={blogPosts.length >= 3 && isBlogSupportedLang(lang)}
				>
					<LazyComponent>
						<SectionContainer>
							<BlogsSection
								city={cityDisplayName}
								pageType={pageType}
								posts={blogPosts}
								onScrollIntoView={trackSectionViews(
									ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
									CITY_PAGE.GET_INSPIRED,
								)}
							/>
						</SectionContainer>
					</LazyComponent>
				</Conditional>
				<LazyComponent>
					<ThingsToDoSection
						cityDisplayName={cityDisplayName}
						cityCode={cityCode}
						lang={lang}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.BROWSE_BY_THEMES,
						)}
					/>
				</LazyComponent>
				<LazyComponent>
					<ReviewSection
						city={cityCode}
						lang={lang}
						isMobile={false}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.REVIEWS,
						)}
					/>
				</LazyComponent>
				<SpaceBlock space={4} />
				<div className='core-column-container'>
					<LazyComponent>
						<NearByCitiesCarousel
							onScrollIntoView={trackSectionViews(
								ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
								CITY_PAGE.NEARBY_CITIES,
							)}
						/>
					</LazyComponent>
				</div>

				<Conditional if={payloadBlocks?.length}>
					<Blocks blocks={payloadBlocks} />
				</Conditional>

				<BreadCrumbContainer>
					<LazyComponent>
						<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
					</LazyComponent>
				</BreadCrumbContainer>
				<LazyComponent>
					<DownloadAppSection />
				</LazyComponent>
			</div>
		</CityPageContainer>
	);
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onMountDispatch({ cityCode, lang: dispatchLang }) {
		const lang =
			dispatchLang ||
			ownProps.router.query.lang ||
			ownProps.lang ||
			DEFAULT_LANG;
		dispatch(changePage(PAGE_TYPE.CITY));
		if (!cityCode) {
			return Promise.resolve();
		}
		return Promise.all([
			ownProps?.zState?.changeCity?.({ cityCode, language: lang }),
			dispatch(
				fetchCategoryFeed({
					cityCode,
					lang,
				}),
			),
			dispatch(
				fetchProductList({
					cityCode,
					params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
					lang,
				}),
			),
		]);
	},
	expandCategories(cityCode: any, categories: any) {
		if (!cityCode) {
			return;
		}
		categories.forEach((category: any) => {
			dispatch(
				fetchProductList({
					cityCode,
					params: getCategoryParams(category),
					lang:
						ownProps.router.query.lang ||
						ownProps.lang ||
						DEFAULT_LANG,
				}),
			);
		});
	},
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onCityChange({ cityCode, lang }) {
		const resolvedLang =
			lang || ownProps.router.query.lang || ownProps.lang || DEFAULT_LANG;
		if (!cityCode) {
			return Promise.resolve();
		}
		return Promise.all([
			ownProps?.zState?.changeCity?.({
				cityCode,
				language: resolvedLang,
			}),
			dispatch(
				fetchCategoryFeed({
					cityCode,
					lang: resolvedLang,
				}),
			),
			dispatch(
				fetchProductList({
					cityCode,
					params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
					lang: resolvedLang,
				}),
			),
		]);
	},
	sendUserAttributes(attributes: any) {
		dispatch(updateUserAttributes(attributes));
	},
	onOverrideLazyload() {
		return dispatch(setLazyOverride());
	},
});

const CitiesPageWithCookies = withCookies(CitiesPageElements);

/**
 * Hook-based replacement for `connect(mapStateToProps, mapDispatchToProps)`.
 * react-redux v8 `connect` uses the nested-subscription tree (`notifyNestedSubs`)
 * which, combined with next-redux-wrapper dispatching HYDRATE during render on
 * client navigation, spirals into React #185 on SPA transitions. `useSelector`/
 * `useDispatch` go through `useSyncExternalStore` instead and avoid that cascade.
 */
const CitiesPageConnected = (ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;

	// Subscribe to the zustand store directly (replaces the withZustandStore HOC
	// and the previous ownProps.zState reads). useZStore defaults to `shallow`.
	const {
		citiesMap,
		currentCityCode: zCurrentCityCode,
		nearByCities,
		changeCity,
	} = useZStore(state => ({
		citiesMap: getZCitiesMap(state),
		currentCityCode: getZCurrentCityCode(state),
		nearByCities: getZNearByCitiesMap(state),
		changeCity: state.changeCity,
	}));

	const routeCityCode = getApiString(query.city);
	const cityCode =
		routeCityCode || ownProps.cityCode || zCurrentCityCode || '';
	const currentCityCode = zCurrentCityCode ?? cityCode;
	const cityInfo = citiesMap?.[cityCode];

	const location = useMemo(
		() => getLocationObjectFromRouter(query, pathname, asPath),
		[query, pathname, asPath],
	);

	// Combined redux selector (useAppSelector defaults to shallowEqual). Using
	// hooks keeps this page out of react-redux's `connect` nested-subscription
	// tree (`notifyNestedSubs`), which loops (React #185) when next-redux-wrapper
	// dispatches HYDRATE during render on client navigation.
	const stateProps = useAppSelector(state => {
		const sections =
			getCategoryFeedSections(state, cityCode) || EMPTY_ARRAY;
		// Preserve legacy behaviour: ensure every section has a title.
		sections.forEach((section: any) => {
			section.title = section.title ?? '';
		});
		const banners = getBanners({
			state,
			platform: BANNERS_PLATFORM.DESKTOP,
			cityCode,
		});
		const firstBanner = banners?.[0];
		const isVideoBanner =
			firstBanner?.type === LANDING_PAGE_BANNER_TYPES.VIDEO;
		const recommendedProductIds =
			state?.productList?.[cityCode]?.[
				`sort-type=${SORT_TYPE.RECOMMENDED}`
			]?.productIdList || EMPTY_ARRAY;

		return {
			lang: getCurrentLanguageCode(state),
			host: getHost(state),
			pageType: getCurrentPage(state),
			sections,
			headerVideoUrl: isVideoBanner ? firstBanner?.url : undefined,
			headerImageUrl: isVideoBanner
				? firstBanner?.info?.videoFallbackUrl
				: firstBanner?.url,
			recommendedProductIds,
			availableRecommendedProductIds: getAvailableProductIds(
				state,
				recommendedProductIds,
			),
			blogPosts: getBlogsByCityCode({ state, cityCode }),
			shouldShowPersonaSection:
				(getPersonas(state, cityCode)?.personaAffinities ?? []).length >
				2,
		};
	});

	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() =>
			mapDispatchToProps(dispatch, {
				...ownProps,
				zState: { changeCity },
			}),
		// dispatch is stable; recompute when changeCity / ownProps change
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch, changeCity, ownProps],
	);

	return (
		<CitiesPageWithCookies
			{...ownProps}
			{...stateProps}
			location={location}
			query={query}
			cityCode={cityCode}
			cityDisplayName={cityInfo?.displayName}
			cityDescription={cityInfo?.description}
			cityId={cityInfo?.id}
			countryCode={citiesMap?.[currentCityCode]?.country?.code || ''}
			nearByCityCodes={nearByCities?.[currentCityCode] ?? []}
			{...dispatchProps}
		/>
	);
};

const CitiesPage = withRouter(CitiesPageConnected);

export default CitiesPage;
