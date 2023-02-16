/* Node Dependencies */
import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import exitIntentDetector from 'ouibounce';
import dynamic from 'next/dynamic';

/* Redux Store */
import { changeCity } from 'Actions/city';
import { fetchCategoryFeed } from 'Thunks/categories';
import { fetchBanners } from 'Thunks/banner';
import { fetchProductList } from 'Thunks/productList';
import { changePage } from 'Actions/page';
import { updateUserAttributes } from 'Actions/user';
import { fetchBlogPosts } from 'Thunks/blogs';

/* Utilities */
import {
	getApiString,
	getCategoryParams,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
import {
	getCitiesHref,
	getCitiesUrl,
	getGlobalPageUrlAsPath,
	getGlobalPageUrlHref,
	shouldShowMembershipBanner,
} from 'Utils/cityUtils';
import {
	getAvailableProductIds,
	getBlogsByCityCode,
	getCategoryFeedSections,
	getCitiesMap,
	getCurrentCountryCode,
	getCurrentPage,
	getHost,
	getNearByCityCodes,
	getSandboxID,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';
import {
	getExitIntentConfiguration,
	getTopProductIds,
	trackEvent,
	trackPageView,
	trackSectionViews,
} from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { isBlogSupportedLang } from 'Utils/gen';
import { getSearchAdoptionExperimentVariant } from 'Utils/experiments/experimentUtils';

/* Components/Containers */
import MustDoThingsSection from 'Containers/common/mustDoThingsSection';
import ProductCardList from 'Components/common/productCardList';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import UniversalSearchStrip from 'Components/common/universalSearchStrip';
import ExpandedCategoryView from 'Components/desktop/expandedCategoryView';
import WishlistModal from 'Components/desktop/wishlistModal';
import Conditional from 'Components/common/conditional';
import StayHomeGiftBanner from 'Containers/desktop/stayHomeGiftBanner';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import CityCardList from 'Components/common/cityCardListV2';
import BreadCrumb from 'Components/common/breadCrumb';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import SectionsTabCarousel from 'Components/desktop/sectionsTabCarousel';
import BlogsSection from 'Components/common/blogsSection';
const MembershipBanner = dynamic(() =>
	import(
		/* webpackChunkName: 'MembershipBanner' */ 'Containers/common/membershipBanner'
	),
);

/* Constants */
import {
	BANNERS_PLATFORM,
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
	SEARCH_LOCATION,
	SECTION_CONSTRUCTOR_PREFIX,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import { ANALYTICS_EVENTS, CITY_PAGE } from 'Constants/analytics';
import { VARIANTS } from 'Constants/experiments';
import WanderfestBanner from 'Components/common/wanderfestBanner';

const LongFormContent = dynamic(() =>
	import('Components/common/longFormContent'),
);

/* Styled Components */
const SpaceBlock = styled.div`
	height: ${props => props.space}rem;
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

const StyledWFBannerContainer = styled.div`
	width: 100%;
	margin: 1.4rem auto 5.6rem;
	margin-top: ${({ $isExperiment }) => ($isExperiment ? '4rem' : '1.4rem')};
	max-width: 120rem;
`;

const sendAnalyticsEvents = availableRecommendedProductIds => {
	const top10Products = getTopProductIds(availableRecommendedProductIds);
	trackPageView({
		pageType: PAGE_TYPE.CITY,
		...(Array.isArray(top10Products) &&
			top10Products.length && { 'Top 10 Products': top10Products }),
	});
	exitIntentDetector(false, getExitIntentConfiguration({}));
};

const CitiesPageElements = ({
	recommendedProductIds,
	sendUserAttributes,
	availableRecommendedProductIds,
	cookies,
	cityDisplayName,
	host,
	onCityChange,
	cityCode,
	location,
	query,
	lang,
	helmetFunctions,
	isDigitalExperienceCity,
	setFetchNearbyCities,
	handleSearchBarDropdown,
	searchBarDropdownStatus,
	nearByCityCodes,
	prismicLongFormContent,
	sections,
	onMountDispatch,
	pageType,
	blogPosts,
	hsid,
}) => {
	const [
		searchAdoptionExperimentVariant,
		setSearchAdoptionExperimentVariant,
	] = useState(null);

	useEffect(() => {
		onMountDispatch({ cityCode, cookies });
	}, []);

	useEffect(() => {
		if (hsid !== HSID_DEFAULT_VALUE && !searchAdoptionExperimentVariant) {
			const variant = getSearchAdoptionExperimentVariant({
				hsid,
				noTrack: true,
			});
			setSearchAdoptionExperimentVariant(variant);
		}
	}, [hsid, searchAdoptionExperimentVariant]);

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

	const sectionTabInfos = sections.map(section => {
		const title = section?.title;
		const tourGroupIds = section?.tourGroups;
		const someTourGroupId = tourGroupIds?.find(
			tgid => tgid?.primaryCategory && tgid?.primarySubCategory,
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
			eventName: 'City Page Banner Clicked',
		});
	};
	const isControl =
		searchAdoptionExperimentVariant === VARIANTS.SEARCH_ADOPTION_CONTROL;
	const showWanderFestBanner =
		cityCode === 'DUBAI' || cityCode === 'ABU_DHABI';

	const showMembershipBanner = shouldShowMembershipBanner({ cityCode });

	return (
		<div className='feed-wrapper'>
			<HelmetUtilities {...helmetFunctions} />
			<div className='feed-page-wrapper'>
				<BannerCarousel
					bannerParams={`platform=${BANNERS_PLATFORM.DESKTOP}`}
					cityDisplayName={cityDisplayName}
					trackClick={trackBannerClick}
				/>
				<Conditional if={isControl}>
					<UniversalSearchStrip
						onCityChange={onCityChange}
						cookies={cookies}
						host={host}
						searchLocation={SEARCH_LOCATION.MID}
						location={location}
						query={query}
						lang={lang}
						setFetchNearbyCities={setFetchNearbyCities}
						searchBarDropdownStatus={searchBarDropdownStatus}
						handleSearchBarDropdown={handleSearchBarDropdown}
						autoScrollOnFocus
					/>
				</Conditional>
				<div>
					<Conditional if={showWanderFestBanner}>
						<StyledWFBannerContainer $isExperiment={!isControl}>
							<WanderfestBanner />
						</StyledWFBannerContainer>
					</Conditional>
					<Conditional if={sectionTabInfos?.length < 4}>
						<SpaceBlock space={4} />
					</Conditional>
					<Conditional if={sectionTabInfos?.length >= 4}>
						<SectionsTabCarousel
							sectionTabInfos={sectionTabInfos}
						/>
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
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.TOP_THINGS_TO_DO,
						)}
					/>
					<SpaceBlock space={7.2} />
					<Conditional if={showMembershipBanner}>
						<MembershipBanner isOnCityPage />
					</Conditional>
					{sections.map(section => (
						<div
							className='core-column-container'
							key={section?.title}
						>
							<ExpandedCategoryView
								location={location}
								cityCode={cityCode}
								cityDisplayName={cityDisplayName}
								section={section}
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
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.BROWSE_BY_THEMES,
					)}
				/>
				<SpaceBlock space={6} />
				<div className='core-column-container'>
					<FeedSectionHeader
						headingType={'h2'}
						title={strings.NEARBY_CITIES_TO_EXPLORE}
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
				<DownloadAppSection isMid={true} />
				<WishlistModal />
			</div>
		</div>
	);
};

const mapStateToProps = (state, ownProps) => {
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
		hsid: getSandboxID(state),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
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
		dispatch(
			fetchBlogPosts({
				city: cityCode,
			}),
		);
	},
	expandCategories(cityCode, categories) {
		categories.forEach(category => {
			dispatch(
				fetchProductList({
					cityCode,
					params: getCategoryParams(category),
					lang: ownProps.router.query.lang,
				}),
			);
		});
	},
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
	sendUserAttributes(attributes) {
		dispatch(updateUserAttributes(attributes));
	},
});

const connectCitiesPage = connect(mapStateToProps, mapDispatchToProps);

const CitiesPage = withRouter(
	connectCitiesPage(withCookies(CitiesPageElements)),
);

export default CitiesPage;
