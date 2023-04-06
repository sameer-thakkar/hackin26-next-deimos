import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

/* Actions/Thunks */
import withCookies from 'HOC/withCookies';

import MustDoThingsSection from 'Containers/common/mustDoThingsSection';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import Heading from 'Components/common/heading';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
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
import { getGlobalPageUrlAsPath, getGlobalPageUrlHref } from 'Utils/cityUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getAvailableProductIds,
	getBanners as getBannersfromStateUtils,
	getBlogsByCityCode,
	getCategoryFeedSections,
	getCategoryIdsByCityCode,
	getCitiesMap,
	getCurrentPage,
	getDiscoverableCityCodes,
	getHost,
	getNearByCityCodes,
	getSandboxID,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';

import { fetchBanners } from 'Thunks/banner';
import { fetchCategoryFeed } from 'Thunks/categories';
import { fetchProductList } from 'Thunks/productList';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { updateUserAttributes } from 'Actions/user';

import { ANALYTICS_EVENTS, CITY_PAGE } from 'Constants/analytics';
import {
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
	BANNERS_PLATFORM,
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
	SEARCH_LOCATION,
	SECTION_CONSTRUCTOR_PREFIX,
	SORT_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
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
		margin-bottom: 4em;
	}
`;

const HeadingSection = styled.div`
	display: flex;
	margin: 2.4em;
	justify-content: space-between;
	align-items: center;

	.heading-text {
		max-width: none !important;
	}

	.city-page-heading-container {
		max-width: 70% !important;
	}

	a {
		margin-left: 2.4em;

		.show-more-container-mobile {
			display: flex;
			justify-content: center;
			align-items: center;
		}

		svg {
			height: 1rem;
			width: 1rem;
			stroke: #444;
			margin-left: 0.3em;
			stroke-width: 0.13rem;
		}

		.view-all-text {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
			color: ${colors.GREY['44']};
		}
	}
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: ${({
		// @ts-expect-error TS(2339): Property 'spaceHeight' does not exist on type 'Pic... Remove this comment to see the full error message
		spaceHeight,
	}) => `${spaceHeight}rem`};
`;

const BreadCrumbContainer = styled.div`
	padding: 2.4rem;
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
	banners,
	availableRecommendedProductIds,
	helmetFunctions,
	isDigitalExperienceCity,
	nearByCityCodes,
	prismicLongFormContent,
	sections,
	location,
	onMountDispatch,
	onCityChange,
	recommendedProductIds,
	pageType,
	blogPosts,
	hsid,
}: any) => {
	const [
		searchEfficacyExperimentVariant,
		setSearchEfficacyExperimentVariant,
	] = useState(null);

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

	useEffect(() => {
		if (hsid !== HSID_DEFAULT_VALUE && !searchEfficacyExperimentVariant) {
			const variant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SEARCH_EFFICACY,
				hsid,
				true,
			);
			setSearchEfficacyExperimentVariant(variant);
		}
	}, [hsid, searchEfficacyExperimentVariant]);

	const componentName = 'cities-page';

	if (!citiesMap) return null;

	const linkTexts = [
		strings.BREADCRUMB_HOME,
		strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
	];

	const linkUrls = [getGlobalPageUrlAsPath({ lang: paramLang }), ''];

	const linkHrefs = [getGlobalPageUrlHref({ lang: paramLang }), ''];

	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	const sectionTabInfos = sections.map((section: any) => {
		const title = section?.title;
		const tourGroupIds = section?.tourGroups;
		const someTourGroupId = tourGroupIds?.find(
			(tgid: any) => tgid?.primaryCategory && tgid?.primarySubCategory,
		);
		const { primaryCategory = {}, primarySubCategory = {} } =
			someTourGroupId ?? {};
		const isCategory = primaryCategory?.displayName === title;
		const entityId = isCategory
			? primaryCategory?.id
			: primarySubCategory?.id;

		return {
			type: SECTION_CONSTRUCTOR_PREFIX,
			tourGroupIds,
			title,
			entityId,
			isCategory,
		};
	});

	const toursLink = `${
		paramLang && paramLang !== 'en' ? `/${paramLang}` : ''
	}/tours/${getWebPathString(cityCode)}`;

	const toursHref = `${
		paramLang && paramLang !== 'en' ? '/[lang]' : ''
	}/tours/[city]`;

	const trackBannerClick = () => {
		trackEvent({
			eventName: 'City Page ProductBanner Clicked',
		});
	};

	const isTreatment =
		searchEfficacyExperimentVariant === VARIANTS.SEARCH_EFFICACY_TREATMENT;

	return (
		<CityPageWrapper>
			<HelmetUtilities {...helmetFunctions} />
			<BannerCarousel
				banners={banners}
				className='main-page-banner'
				pageType={PAGE_TYPE.CITY}
				isMobile
				cityDisplayName={cityDisplayName}
				trackClick={trackBannerClick}
				cityCode={cityCode}
			/>
			<Conditional if={!isTreatment}>
				<div className='feed-container search-feed-container'>
					<SearchBox
						currentPage={PAGE_TYPE.CITY}
						searchLocation={SEARCH_LOCATION.MID}
					/>
				</div>
			</Conditional>
			<div>
				<Conditional if={sectionTabInfos?.length >= 4}>
					<SectionsTabCarousel
						carouselSections={sectionTabInfos}
						marginBetweenSections={24}
					/>
				</Conditional>
				<div className='feed-container no-padding-top'>
					<HeadingSection>
						<TrackScrollIntoView
							// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
							callback={trackSectionViews(
								ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
								CITY_PAGE.TOP_EXPERIENCES,
							)}
						>
							<Heading className='city-page-heading-container core-section-header-container'>
								<LH2 className={'heading-text'}>
									{strings.formatString(
										isDigitalExperienceCity
											? strings.CTP_CFP_BESTSELLERS.title
											: strings.CTP_CFP_TOP_EXP_IN_CITY
													.title,
										cityDisplayName,
									)}
								</LH2>
							</Heading>
						</TrackScrollIntoView>
						<Link prefetch={false} as={toursLink} href={toursHref}>
							<a className='show-more'>
								<div className={'show-more-container-mobile'}>
									<LSpan className={'view-all-text'}>
										{strings.CMN_SEE_ALL}
									</LSpan>
									<ChevronRightSvg />
								</div>
							</a>
						</Link>
					</HeadingSection>
					<RevampedProductCardGrid
						// @ts-expect-error TS(2769): No overload matches this call.
						productIds={availableRecommendedProductIds}
						showCityName={false}
						horizontal={true}
					/>
				</div>
				<TopAttractionSection
					lang={paramLang}
					cityCode={cityCode}
					cityName={cityDisplayName}
					// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.TOP_THINGS_TO_DO,
					)}
				/>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<SpaceBlock spaceHeight={2.4} />
				{sections.map((section: any) => (
					<ExpandedCategoryView
						key={section?.title}
						cityCode={cityCode}
						location={location}
						className='feed-container no-padding-top'
						gridClassName={componentName}
						cityDisplayName={cityDisplayName}
						section={section}
						// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							section?.title,
						)}
					/>
				))}
			</div>
			<MustDoThingsSection
				cityName={cityDisplayName}
				cityCode={cityCode}
				lang={paramLang}
				// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
					CITY_PAGE.MUST_DO_THINGS,
				)}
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
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<SpaceBlock spaceHeight={4.8} />
				</>
			</Conditional>
			<ThingsToDoSection
				cityDisplayName={cityDisplayName}
				cityCode={cityCode}
				lang={paramLang}
				// @ts-expect-error TS(2322): Type '(ref: any) => void' is not assignable to typ... Remove this comment to see the full error message
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
					CITY_PAGE.BROWSE_BY_THEMES,
				)}
				isMobile
			/>
			<div className='feed-container no-top-padding margin-bottom'>
				<TrackScrollIntoView
					// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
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
					linkHrefs={linkHrefs}
				/>
			</BreadCrumbContainer>
			<DownloadSection />
			<WhyHeadoutStrip />
		</CityPageWrapper>
	);
};

const getBanners = (state: any, params: any) => {
	const placeHolderBanners = BANNER_IMAGE_URLS_CITY_PAGE_MOBILE.map(url => ({
		imageUrl: url,
		redirectUrl: '',
		imageHtml: '',
	}));
	return getBannersfromStateUtils(state, params, placeHolderBanners);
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
	const pageType = getCurrentPage(state);
	const blogPosts = getBlogsByCityCode({ state, cityCode });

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
		banners: getBanners(state, `platform=${BANNERS_PLATFORM.MOBILE}`),
		host: getHost(state),
		isDigitalExperienceCity: isDigitalExperienceCity(state),
		cityCodes: getDiscoverableCityCodes(state),
		nearByCityCodes: getNearByCityCodes(state),
		sections,
		pageType,
		blogPosts,
		hsid: getSandboxID(state),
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
		dispatch(
			fetchBanners({
				cityCode,
				params: `platform=${BANNERS_PLATFORM.MOBILE}`,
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
		dispatch(
			fetchBanners({
				cityCode,
				params: `platform=${BANNERS_PLATFORM.MOBILE}`,
			}),
		);
	},
});

const connectCitiesPage = connect(mapStateToProps, mapDispatchToProps);

const CitiesPage = withRouter(
	connectCitiesPage(withCookies(CitiesPageElements)),
);

export default CitiesPage;
