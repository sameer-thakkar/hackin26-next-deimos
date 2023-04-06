
import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'ouib... Remove this comment to see the full error message
import exitIntentDetector from 'ouibounce';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import MustDoThingsSection from 'Containers/common/mustDoThingsSection';
import StayHomeGiftBanner from 'Containers/desktop/stayHomeGiftBanner';

import BreadCrumb from 'Components/common/breadCrumb';
import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductCardList from 'Components/common/productCardList';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import ExpandedCategoryView from 'Components/desktop/expandedCategoryView';
import SectionsTabCarousel from 'Components/desktop/sectionsTabCarousel';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import ViewAllLink from 'Components/desktop/viewAllLink';
import WishlistModal from 'Components/desktop/wishlistModal';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import {
	getExitIntentConfiguration,
	getTopProductIds,
	trackEvent,
	trackPageView,
	trackSectionViews,
} from 'Utils/analytics';
import {
	getCitiesHref,
	getCitiesUrl,
	getGlobalPageUrlAsPath,
	getGlobalPageUrlHref,
} from 'Utils/cityUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getAvailableProductIds,
	getBlogsByCityCode,
	getCategoryFeedSections,
	getCitiesMap,
	getCurrentCountryCode,
	getCurrentPage,
	getHost,
	getNearByCityCodes,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';
import {
	getApiString,
	getCategoryParams,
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
	BANNERS_PLATFORM,
	PAGE_TYPE,
	SECTION_CONSTRUCTOR_PREFIX,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
);

/* Styled Components */
const SpaceBlock = styled.div`
	height: ${props => (props as any).space}rem;
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 120rem;
	margin: 8.4rem auto 3.2rem;
`;

const SectionContainer = styled.div`
	width: 100%;
	max-width: 120rem;
	margin: 0 auto;
`;

const sendAnalyticsEvents = (availableRecommendedProductIds: any) => {
	const top10Products = getTopProductIds(availableRecommendedProductIds);
	trackPageView({
		pageType: PAGE_TYPE.CITY,
		...(Array.isArray(top10Products) &&
			top10Products.length && { 'Top 10 Products': top10Products }),
	});
	// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
	exitIntentDetector(false, getExitIntentConfiguration({}));
};

const CitiesPageElements = ({
	recommendedProductIds,
	sendUserAttributes,
	availableRecommendedProductIds,
	cookies,
	cityDisplayName,
	onCityChange,
	cityCode,
	location,
	lang,
	helmetFunctions,
	isDigitalExperienceCity,
	nearByCityCodes,
	prismicLongFormContent,
	sections,
	onMountDispatch,
	pageType,
	blogPosts,
}: any) => {
	useEffect(() => {
		onMountDispatch({ cityCode, cookies });
	}, []);

	useEffect(() => {
		sendAnalyticsEvents(availableRecommendedProductIds);
		sendUserAttributes({ lastCityViewed: cityDisplayName });
	}, [recommendedProductIds, cityDisplayName]);

	useDidUpdateEffect(() => {
		onCityChange({
			cityCode,
		});
	}, [cityCode]);

	const componentName = 'cities-page';

	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	const linkTexts = [
		strings.BREADCRUMB_HOME,
		strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
	];

	const linkUrls = [getGlobalPageUrlAsPath({ lang }), ''];

	const linkHrefs = [getGlobalPageUrlHref({ lang }), ''];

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

	const feedSectionHeaderTitle = isDigitalExperienceCity
		? strings.CTP_CFP_BESTSELLERS.title
		: strings.CTP_CFP_TOP_EXP_IN_CITY.title;

	const feedSectionHeaderCity = isDigitalExperienceCity
		? ''
		: cityDisplayName;

	const toursHref = `${lang && lang !== 'en' ? '/[lang]' : ''}/tours/[city]`;

	const toursLink = `${
		lang && lang !== 'en' ? `/${lang}` : ''
	}/tours/${getWebPathString(cityCode)}`;

	const trackBannerClick = () => {
		trackEvent({
			eventName: 'City Page ProductBanner Clicked',
		});
	};

	return (
		<div className='feed-wrapper'>
			<HelmetUtilities {...helmetFunctions} />
			<div className='feed-page-wrapper'>
				<BannerCarousel
					bannerParams={`platform=${BANNERS_PLATFORM.DESKTOP}`}
					cityDisplayName={cityDisplayName}
					trackClick={trackBannerClick}
					cityCode={cityCode}
				/>
				<div>
					<Conditional if={sectionTabInfos?.length < 4}>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<SpaceBlock space={4} />
					</Conditional>

					<Conditional if={sectionTabInfos?.length >= 4}>
						<SectionsTabCarousel
							// @ts-expect-error TS(2769): No overload matches this call.
							sectionTabInfos={sectionTabInfos}
						/>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<SpaceBlock space={3.2} />
					</Conditional>
					{availableRecommendedProductIds?.length > 0 ? (
						<div className='core-column-container'>
							<FeedSectionHeader
								headingType={'h2'}
								title={strings.formatString(
									feedSectionHeaderTitle,
									feedSectionHeaderCity,
								)}
								// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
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
									<ViewAllLink
										href={toursHref}
										to={toursLink}
									/>
								</Conditional>
							</FeedSectionHeader>
							<ProductCardList
								productIds={availableRecommendedProductIds}
								showCityName={false}
								className={componentName}
								listNameInAnalytics='Headout Picks'
								renderImagesInServer={true}
							/>
						</div>
					) : null}

					<Conditional if={isDigitalExperienceCity}>
						<div className='core-column-container'>
							<StayHomeGiftBanner lang={lang} />
						</div>
					</Conditional>
					<TopAttractionSection
						lang={lang}
						cityCode={cityCode}
						cityName={cityDisplayName}
						// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.TOP_THINGS_TO_DO,
						)}
					/>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<SpaceBlock space={7.2} />
					{sections.map((section: any) => (
						<div
							className='core-column-container'
							key={section?.title}
						>
							<ExpandedCategoryView
								location={location}
								cityCode={cityCode}
								cityDisplayName={cityDisplayName}
								section={section}
								// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
								onScrollIntoView={trackSectionViews(
									ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
									section?.title,
								)}
							/>
						</div>
					))}
				</div>
				<MustDoThingsSection
					cityName={cityDisplayName}
					cityCode={cityCode}
					lang={lang}
					// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.MUST_DO_THINGS,
					)}
				/>

				<Conditional
					if={blogPosts.length >= 3 && isBlogSupportedLang(lang)}
				>
					<SectionContainer>
						<BlogsSection
							city={cityDisplayName}
							pageType={pageType}
							posts={blogPosts}
						/>
					</SectionContainer>
				</Conditional>
				<ThingsToDoSection
					cityDisplayName={cityDisplayName}
					cityCode={cityCode}
					lang={lang}
					// @ts-expect-error TS(2322): Type '(ref: any) => void' is not assignable to typ... Remove this comment to see the full error message
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.BROWSE_BY_THEMES,
					)}
				/>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<SpaceBlock space={6} />
				<div className='core-column-container'>
					<FeedSectionHeader
						headingType={'h2'}
						title={strings.NEARBY_CITIES_TO_EXPLORE}
						// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.NEARBY_CITIES,
						)}
					>
						<ViewAllLink
							href={getCitiesHref(lang)}
							to={getCitiesUrl(lang)}
						/>
					</FeedSectionHeader>
					<CityCardList
						paramLang={lang}
						preCalculatedCityCodes={nearByCityCodes}
						isNearByCitiesSection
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
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<DownloadAppSection isMid={true} />
				<WishlistModal />
			</div>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang } = query;
	const cityCode = getApiString(ownProps.router.query.city);
	const sections = getCategoryFeedSections(state, cityCode) || [];
	const cityDisplayName = state?.city?.citiesMap?.[cityCode]?.displayName;
	const recommendedProductIds =
		state?.productList?.[cityCode]?.[`sort-type=${SORT_TYPE.RECOMMENDED}`]
			?.productIdList || [];
	const blogPosts = getBlogsByCityCode({ state, cityCode: cityCode });
	const pageType = getCurrentPage(state);
	return {
		location,
		lang,
		query,
		citiesMap: getCitiesMap(state),
		isDigitalExperienceCity: isDigitalExperienceCity(state),
		cityCode,
		cityDisplayName,
		recommendedProductIds,
		availableRecommendedProductIds: getAvailableProductIds(
			state,
			recommendedProductIds,
		),
		host: getHost(state),
		countryCode: getCurrentCountryCode(state),
		nearByCityCodes: getNearByCityCodes(state),
		sections,
		blogPosts,
		pageType,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onMountDispatch({ cityCode }) {
		dispatch(changePage(PAGE_TYPE.CITY));
		dispatch(changeCity({ cityCode }));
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
				params: `platform=${BANNERS_PLATFORM.DESKTOP}`,
			}),
		);
	},
	expandCategories(cityCode: any, categories: any) {
		categories.forEach((category: any) => {
			dispatch(
				fetchProductList({
					cityCode,
					params: getCategoryParams(category),
					lang: ownProps.router.query.lang,
				}),
			);
		});
	},
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onCityChange({ cityCode }) {
		dispatch(changeCity({ cityCode }));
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
				params: `platform=${BANNERS_PLATFORM.DESKTOP}`,
			}),
		);
	},
	sendUserAttributes(attributes: any) {
		dispatch(updateUserAttributes(attributes));
	},
});

const connectCitiesPage = connect(mapStateToProps, mapDispatchToProps);

const CitiesPage = withRouter(
	connectCitiesPage(withCookies(CitiesPageElements)),
);

export default CitiesPage;
