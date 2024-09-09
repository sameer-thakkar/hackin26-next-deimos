import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import MustDoThingsSection from 'Containers/common/mustDoThingsSection';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import Heading from 'Components/common/heading';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ReviewSection from 'Components/common/reviewSection';
import SearchBox from 'Components/common/searchBox';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import BannerCarousel from 'Components/mobile/bannerCarousel';
import DownloadSection from 'Components/mobile/downloadSection';
import ExpandedCategoryView from 'Components/mobile/expandedCategoryView';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import RevampedProductCardGrid from 'Components/mobile/revampedProductCardGrid';
import SectionsTabCarousel from 'Components/mobile/sectionsTabCarousel';
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';

import { ChevronRightSvg } from 'Assets/svg/feedPage/ChevronRightSvg';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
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
	getAvailableProductIds,
	getBlogsByCityCode,
	getCategoryFeedSections,
	getCategoryIdsByCityCode,
	getCitiesMap,
	getCurrentPage,
	getDiscoverableCityCodes,
	getHost,
	getNearByCityCodes,
	getPersonas,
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
import { PAGE_TYPE, SEARCH_LOCATION, SORT_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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

const HeadingSection = styled.div`
	display: flex;
	margin: 1.5rem;
	justify-content: space-between;
	align-items: center;

	.heading-text {
		max-width: none !important;
	}

	.city-page-heading-container {
		max-width: 70% !important;
	}

	a {
		margin-left: 1.5rem;

		.show-more-container-mobile {
			display: flex;
			justify-content: center;
			align-items: center;
		}

		svg {
			height: 0.75rem;
			width: 0.75rem;
			stroke: #444;
			margin-left: 0.25rem;
			stroke-width: 0.0813rem;
		}

		.view-all-text {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
			color: ${colors.GREY['44']};
		}
	}
`;

const SpaceBlock = styled.div<{ spaceHeight: number }>`
	width: 100%;
	height: ${({ spaceHeight }) => `${spaceHeight}rem`};
`;

const BreadCrumbContainer = styled.div`
	padding: 1.5rem;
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

	if (!citiesMap) return null;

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
		sectionTab,
		index,
	}: {
		sectionTab: Record<string, any>;
		index: number;
	}) => {
		const { title } = sectionTab;
		trackEvent({
			eventName: ANALYTICS_EVENTS.CATEGORY_TAB_CLICKED,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: title,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};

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
						carouselSections={sectionTabInfos}
						onOverrideLazyload={onOverrideLazyload}
						onSectionTabClick={trackCategoryTabClick}
					/>
				</Conditional>
				<RecentlyViewedProductList
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.RECENTLY_VIEWED,
					)}
					lang={paramLang}
				/>
				<div className='feed-container no-padding-top'>
					<HeadingSection>
						<TrackScrollIntoView
							callback={trackSectionViews(
								ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
								CITY_PAGE.TOP_EXPERIENCES,
							)}
						>
							<Heading className='city-page-heading-container core-section-header-container'>
								<LH2 className={'heading-text'}>
									{strings.formatString(
										strings.CTP_CFP_TOP_EXP_IN_CITY.title,
										cityDisplayName,
									)}
								</LH2>
							</Heading>
						</TrackScrollIntoView>
						<Link
							prefetch={false}
							as={toursLink}
							href={toursHref}
							className='show-more'
						>
							<div className={'show-more-container-mobile'}>
								<LSpan className={'view-all-text'}>
									{strings.CMN_SEE_ALL}
								</LSpan>
								<ChevronRightSvg />
							</div>
						</Link>
					</HeadingSection>
					<RevampedProductCardGrid
						productIds={availableRecommendedProductIds}
						showCityName={false}
						horizontal={true}
						parentIdentifier={createSanitisedIdentifer(
							CITY_PAGE.TOP_EXPERIENCES,
						)}
					/>
				</div>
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
			<div className='feed-container no-top-padding margin-bottom'>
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
