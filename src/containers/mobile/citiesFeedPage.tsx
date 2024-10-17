import React, { useEffect } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import MustDoThingsSection from 'Containers/common/mustDoThingsSection';
import {
	Container,
	Heading as PersonaAffinityHeading,
} from 'Containers/common/personaAffinity/entryBox/styles';

import { MobileBlogsContainer } from 'Components/common/blogsSection/styles';
import BreadCrumb from 'Components/common/breadCrumb';
import { SubCategoriesContainer } from 'Components/common/categoriesAndSubCategories/style';
import Conditional from 'Components/common/conditional';
import Heading from 'Components/common/heading';
import LazyComponent from 'Components/common/lazyComponent';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import PageLoader from 'Components/common/pageLoader';
import ReviewSection from 'Components/common/reviewSection';
import {
	Heading as ReviewHeading,
	MobileCarousel,
} from 'Components/common/reviewSection/style';
import SearchBox from 'Components/common/searchBox';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import { ThingsToDoSectionWrapper } from 'Components/common/thingsToDoSection/style';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import { SectionTabInfo } from 'Components/desktop/sectionsTabCarousel/interface';
import BannerCarousel from 'Components/mobile/bannerCarousel';
import { StyledCollectionCardRating } from 'Components/mobile/collectionCard';
import DownloadSection from 'Components/mobile/downloadSection';
import ExpandedCategoryView from 'Components/mobile/expandedCategoryView';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import TopAttractionSection, {
	FeedSectionHeader,
} from 'Components/mobile/topAttractionSection';
import TopExperiencesSection from 'Components/mobile/topExperiencesSection';
import { CitiesPageHeadingSection } from 'Components/mobile/topExperiencesSection/styles';
import WhyHeadoutStrip, {
	WhyHeadoutContainer,
} from 'Components/mobile/whyHeadoutStrip';

import useABTesting from 'Hooks/useABTesting';
import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import {
	getTopProductIds,
	trackEvent,
	trackPageView,
	trackSectionViews,
} from 'Utils/analytics';
import {
	getCityImage,
	getGlobalPageUrlAsPath,
	getSectionTabInfos,
} from 'Utils/cityUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getAvailableProductIds,
	getBlogsByCityCode,
	getCategoryFeedSections,
	getCategoryIdsByCityCode,
	getCitiesMap,
	getCurrentPage,
	getHost,
	getNearByCityCodes,
	getPersonas,
	isBot,
} from 'Utils/stateUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';

import { setLazyOverride } from 'Thunks/app';
import { fetchCategoryFeed } from 'Thunks/categories';
import { fetchProductList } from 'Thunks/productList';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { updateUserAttributes } from 'Actions/user';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';
import {
	CITY_PAGE_CONTENT_START_ID,
	PAGE_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import CityBanner from './cityBanner';
import RecentlyViewedProductList from './recentlyViewedListWrapper';

const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
);

const PersonaAffinityEntryBox = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PersonaAffinityEntryBox' */ 'Containers/common/personaAffinity/entryBox'
		),
);
const CityPageProductFeed = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CityPageProductFeed' */ 'Containers/mobile/cityPageProductFeed'
		),
	{ ssr: false },
);
const SectionsTabCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: 'SectionTabsCarousel' */ 'Components/mobile/sectionsTabCarousel'
		),
);

const BreadCrumbContainer = styled.div`
	padding: 1.5rem;
`;
/* Styled Components */
const CityPageWrapper = styled.div`
	.heading-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		max-width: 69%;
		color: ${colors.GREY['44']};
	}

	.heading-desc-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['66']};
	}

	.view-all-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		color: ${colors.GREY['44']};
	}

	.no-padding-top {
		padding-top: 0;
	}

	.circular-categories-container .nearby-cities-see-all {
		top: 4px;
	}

	.things-to-do-section {
		margin-top: 0;
	}

	.margin-bottom {
		margin-bottom: 2.5rem;
	}
`;

const SpaceBlock = styled.div<{ spaceHeight: number }>`
	width: 100%;
	height: ${({ spaceHeight }) => `${spaceHeight}rem`};
`;

const sendAnalyticsEvents = (
	availableRecommendedProductIds: any,
	cityDisplayName: any,
) => {
	const top10Products = getTopProductIds(availableRecommendedProductIds);
	updateUserAttributes({ lastCityViewed: cityDisplayName });
	trackPageView({
		pageType: PAGE_TYPE.CITY,
		...(Array.isArray(top10Products) &&
			top10Products.length && { 'Top 10 Products': top10Products }),
	});
};

const CitiesPageElements = ({
	citiesMap,
	paramLang,
	cityDisplayName,
	cityCode,
	availableRecommendedProductIds,
	helmetFunctions,
	nearByCityCodes,
	prismicLongFormContent,
	sections,
	location,
	onMountDispatch,
	onCityChange,
	recommendedProductIds,
	pageType,
	blogPosts,
	shouldShowPersonaSection,
	onOverrideLazyload,
}: any) => {
	const isUser = useSelector(state => !isBot(state));

	useEffect(() => {
		onMountDispatch({ cityCode });
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}, []);

	useEffect(() => {
		sendAnalyticsEvents(availableRecommendedProductIds, cityDisplayName);
	}, [recommendedProductIds, cityDisplayName]);

	useDidUpdateEffect(() => {
		onCityChange({ cityCode });
	}, [cityCode]);

	const componentName = 'cities-page';

	const linkTexts = [
		strings.BREADCRUMB_HOME,
		strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
	];
	const linkUrls = [getGlobalPageUrlAsPath({ lang: paramLang }), ''];

	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	const sectionTabInfos = getSectionTabInfos(sections);

	const toursLink = `${
		paramLang && paramLang !== 'en' ? `/${paramLang}` : ''
	}/tours/${getWebPathString(cityCode)}`;

	const toursHref = `${
		paramLang && paramLang !== 'en' ? '/[lang]' : ''
	}/tours/[city]`;

	const trackCategoryTabClick = ({
		sectionTabInfo,
		index,
	}: {
		sectionTabInfo: SectionTabInfo;
		index: number;
	}) => {
		const { title } = sectionTabInfo;
		trackEvent({
			eventName: ANALYTICS_EVENTS.CATEGORY_TAB_CLICKED,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: title,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};

	if (!citiesMap) return null;

	return (
		<CityPageWrapper>
			<HelmetUtilities {...helmetFunctions} />
			<BannerCarousel cityDisplayName={cityDisplayName} />
			<div className='feed-container search-feed-container'>
				<SearchBox
					currentPage={PAGE_TYPE.CITY}
					searchLocation={SEARCH_LOCATION.MID}
				/>
			</div>
			<div>
				<Conditional if={sectionTabInfos?.length >= 4}>
					<SectionsTabCarousel
						sectionTabsInfo={sectionTabInfos}
						resetAtTop
						topOffset={136}
						onOverrideLazyload={onOverrideLazyload}
						onSectionTabClick={trackCategoryTabClick}
					/>
				</Conditional>
				<div id={CITY_PAGE_CONTENT_START_ID} />
				<RecentlyViewedProductList
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.RECENTLY_VIEWED,
					)}
					lang={paramLang}
				/>
				<TopExperiencesSection
					cityDisplayName={cityDisplayName}
					toursHref={toursHref}
					availableRecommendedProductIds={
						availableRecommendedProductIds
					}
					cityCode={cityCode}
				/>
				<TopAttractionSection
					lang={paramLang}
					cityCode={cityCode}
					cityName={cityDisplayName}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.TOP_THINGS_TO_DO,
					)}
					attractionsCountLimit={15}
				/>
				<Conditional if={shouldShowPersonaSection}>
					<PersonaAffinityEntryBox
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.PERSONA_AFFINITY,
						)}
					/>
				</Conditional>
				<SpaceBlock spaceHeight={2.4} />
				{sections.map((section: any, sectionIndex: number) => (
					<LazyComponent
						key={section?.title}
						id={sectionTabInfos[sectionIndex]?.lazyContainerId}
					>
						<ExpandedCategoryView
							key={section?.title}
							cityCode={cityCode}
							location={location}
							className='feed-container no-padding-top'
							gridClassName={componentName}
							section={section}
							onScrollIntoView={trackSectionViews(
								ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
								section?.title,
							)}
							sectionIndex={sectionIndex}
						/>
					</LazyComponent>
				))}
			</div>
			<MustDoThingsSection
				cityName={cityDisplayName}
				cityCode={cityCode}
				lang={paramLang}
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
					CITY_PAGE.MUST_DO_THINGS,
				)}
				cityCategoryRank={sectionTabInfos?.length + 1}
			/>

			<Conditional
				if={blogPosts.length >= 3 && isBlogSupportedLang(paramLang)}
			>
				<>
					<BlogsSection
						city={cityDisplayName}
						pageType={pageType}
						posts={blogPosts}
					/>
					<SpaceBlock spaceHeight={4.8} />
				</>
			</Conditional>
			<ThingsToDoSection
				cityDisplayName={cityDisplayName}
				cityCode={cityCode}
				lang={paramLang}
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
					CITY_PAGE.BROWSE_BY_THEMES,
				)}
				isMobile
			/>
			<ReviewSection city={cityCode} />
			<div
				className={'feed-container margin-bottom nearby-cities-section'}
			>
				<TrackScrollIntoView
					callback={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.NEARBY_CITIES,
					)}
				>
					<Heading className='feed-elements-heading core-section-header-container'>
						<LH2 className={'heading-text'}>
							{strings.NEARBY_CITIES_TO_EXPLORE}
						</LH2>
					</Heading>
				</TrackScrollIntoView>
				<HorizontalCityCardList
					paramLang={paramLang}
					cityCodes={nearByCityCodes}
					citiesMap={citiesMap}
					// @ts-expect-error TS(2322): Type '{ paramLang: any; cityCodes: any; citiesMap:... Remove this comment to see the full error message
					imageInView={4}
					showViewAll={true}
					showChevron={true}
					isNearbyCities
				/>
			</div>
			<Conditional if={slices}>
				<LongFormContent
					slices={slices}
					lfcSuffixOverride={lfcSuffixOverride}
					entityDisplayName={cityDisplayName}
					wrapInFAQSchema={wrapInFAQSchema}
				/>
			</Conditional>
			<BreadCrumbContainer>
				<BreadCrumb
					linkTexts={linkTexts}
					linkUrls={linkUrls}
					isMobile
				/>
			</BreadCrumbContainer>
			<DownloadSection />
			<WhyHeadoutStrip />
		</CityPageWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const paramLang = query.lang;
	const cityCode = getApiString(query.city);
	const categoryIds = getCategoryIdsByCityCode(state, cityCode) || [];
	const cityDisplayName = state?.city?.citiesMap?.[cityCode]?.displayName;
	const recommendedProductIds =
		state?.productList?.[cityCode]?.[`sort-type=${SORT_TYPE.RECOMMENDED}`]
			?.productIdList || [];
	const sections = getCategoryFeedSections(state, cityCode) || [];
	sections.forEach((section: any) => {
		section.title = section.title ?? '';
	});

	const pageType = getCurrentPage(state);
	const blogPosts = getBlogsByCityCode({ state, cityCode });

	const shouldShowPersonaSection =
		(getPersonas(state, cityCode)?.personaAffinities ?? []).length > 2;

	return {
		location,
		paramLang,
		citiesMap: getCitiesMap(state),
		categoryIds,
		cityCode,
		cityDisplayName,
		recommendedProductIds,
		availableRecommendedProductIds: getAvailableProductIds(
			state,
			recommendedProductIds,
		),
		host: getHost(state),
		nearByCityCodes: getNearByCityCodes(state),
		sections,
		pageType,
		blogPosts,
		shouldShowPersonaSection,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onMountDispatch({ cityCode }) {
		dispatch(changeCity({ cityCode }));
		dispatch(changePage(PAGE_TYPE.CITY));
		dispatch(
			fetchCategoryFeed({
				cityCode,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				lang: ownProps.router.query.lang,
			}),
		);
	},
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onCityChange({ cityCode }) {
		dispatch(
			fetchCategoryFeed({
				cityCode,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(changeCity({ cityCode }));
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				lang: ownProps.router.query.lang,
			}),
		);
	},
	onOverrideLazyload() {
		return dispatch(setLazyOverride());
	},
});

const connectCitiesPage = connect(mapStateToProps, mapDispatchToProps);

const CitiesPage = withRouter(
	connectCitiesPage(withCookies(CitiesPageElements)),
);

export default CitiesPage;
