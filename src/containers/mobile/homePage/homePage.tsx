import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { CITY_SORT_TYPE } from 'Services/city/fetchCitiesByParams';
import {
	getCitiesMap as getZCitiesMap,
	getRankedCitiesByKey,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import { Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import Heading from 'Components/common/heading';
import LazyComponent from 'Components/common/lazyComponent';
import { SpaceBlock } from 'Components/common/spaceBlock';
import StaticBanner from 'Components/common/staticBanner';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { trackSectionViews } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import { sendHomePageViewEvent } from 'Utils/homePage';
import { getFirstValidLocale } from 'Utils/localizationUtils';
import { getProductIdListFromTag } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { changePage } from 'Actions/page';

import { ANALYTICS_EVENTS, HOME_PAGE } from 'Constants/analytics';
import {
	BANNER_HOMEPAGE_MOBILE,
	DEFAULT_LANG,
	GLOBAL_CITY_CODE,
	GLOBAL_HEADOUT_PICKS_TAG,
	HEADOUT_PICKS_EXPERIENCES,
	HOME_PAGE_CONTENT_START_ID,
	PAGE_TYPE,
} from 'Constants/constants';

import { homePageWrapperStyles, styledHeadingStyles } from './styles';
import type { THomePageProps } from './types';

const ReviewsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "reviews-section" */ 'Components/common/GlobalReviewSection'
		),
);
const WhyHeadoutSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileHomeWhyHeadoutSection' */ 'Components/common/globalHeadoutPerksSection'
		),
);

const PartnersSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "partners-section" */ 'Components/common/partnersSection'
		),
	{
		ssr: false,
	},
);
const DownloadAppSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileHomeDownloadAppSection' */ 'Components/common/downloadAppSection'
		),
	{
		ssr: false,
	},
);
const HowHOWorksCarouselSlice = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileHomeHowHowWorksCarouselSlice' */ 'Components/common/howHOWorksCarouselSlice'
		),
	{
		ssr: false,
	},
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileHomeThingsToDoSection' */ 'Components/common/thingsToDoSection'
		),
);
const HorizontalCityCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileHomeHorizontalCityCardList' */ 'Components/mobile/horizontalCityCardList'
		),
);
const TopAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileHomeTopAttractionSection' */ 'Components/mobile/topAttractionSection'
		),
);
const WhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileHomeWhyHeadoutStrip' */ 'Components/mobile/whyHeadoutStrip'
		),
);
const RevampedProductCardGrid = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileHomeRevampedProductCardGrid' */ 'Components/mobile/revampedProductCardGrid'
		),
);
const RecentlyViewedProductList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'mobileHomeRecentlyViewedListWrapper' */ 'Containers/mobile/recentlyViewedListWrapper'
		),
	{
		ssr: false,
	},
);

const selectHomePageZustandState = (state: TStoreState) => ({
	cityCodes: getRankedCitiesByKey(state, CITY_SORT_TYPE.TOP),
	cities: getZCitiesMap(state),
	isCitiesLoading: state.isFetching,
});

const selectHeadoutPicksProductIds = (state: any) =>
	getProductIdListFromTag(state, GLOBAL_HEADOUT_PICKS_TAG)?.slice(
		0,
		HEADOUT_PICKS_EXPERIENCES,
	);

const HomePage = (props: THomePageProps) => {
	const intl = useIntlAdapter();
	const dispatch = useDispatch();
	const {
		deviceType,
		params,
		location,
		helmetFunctions,
		lang: appLang,
	} = props;
	const query = params ?? location?.query;
	const queryLang =
		typeof query?.lang === 'string'
			? query.lang.toLowerCase()
			: Array.isArray(query?.lang)
			? query.lang[0]?.toLowerCase() ?? ''
			: '';
	const lang =
		getFirstValidLocale([appLang || '', queryLang, DEFAULT_LANG]) ??
		DEFAULT_LANG;
	const headoutPicksProductIds = useSelector(selectHeadoutPicksProductIds);
	const { cityCodes, cities, isCitiesLoading } = useZStore(
		selectHomePageZustandState,
	);
	const shouldShowLoader = isCitiesLoading && cityCodes.length === 0;

	useEffect(() => {
		dispatch(changePage(PAGE_TYPE.HOME));
		sendHomePageViewEvent();
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}, [dispatch]);

	if (shouldShowLoader) return <BrandLoader isLoading />;

	return (
		<div className={cx(homePageWrapperStyles, 'feed-page-wrapper')}>
			<HelmetUtilities {...(helmetFunctions ?? {})} />
			<StaticBanner
				banner={BANNER_HOMEPAGE_MOBILE}
				deviceType={deviceType}
			/>
			<div id={HOME_PAGE_CONTENT_START_ID} />
			<WhyHeadoutSection />
			<RecentlyViewedProductList
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
					HOME_PAGE.RECENTLY_VIEWED,
				)}
				lang={lang}
			/>
			<TrackScrollIntoView
				callback={trackSectionViews(
					ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
					HOME_PAGE.TOP_DESTINATIONS,
				)}
			>
				<div className='feed-container no-top-padding core-section-header-container'>
					<div className={styledHeadingStyles}>
						<Text as='h2' textStyle={'heading.regular'}>
							{intl.t('HOME_PAGE.CITIES_HEADING')}
						</Text>
					</div>
					<HorizontalCityCardList
						paramLang={lang}
						cityCodes={cityCodes}
						citiesMap={cities}
						imagesInView={4}
						showViewAll={true}
						showChevron={true}
						isHomePage
					/>
				</div>
			</TrackScrollIntoView>

			<TrackScrollIntoView
				callback={trackSectionViews(
					ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
					HOME_PAGE.TOP_RECOMMENDATIONS,
				)}
			>
				<div className='feed-container no-top-padding core-section-header-container'>
					<Heading className='feed-elements-heading headout-picks-title'>
						<Text as='h2' textStyle='heading.regular'>
							{intl.t('CTP_CFP_HEADOUT_PICKS.title')}
						</Text>
					</Heading>
					<LazyComponent placeHolderHeight='24rem'>
						<RevampedProductCardGrid
							productIds={headoutPicksProductIds}
							showCityName={false}
							horizontal={true}
							parentIdentifier={createSanitisedIdentifer(
								intl.t('CTP_CFP_HEADOUT_PICKS.title'),
							)}
						/>
					</LazyComponent>
				</div>
			</TrackScrollIntoView>
			<LazyComponent placeHolderHeight='24rem'>
				<TopAttractionSection
					lang={lang}
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.TOP_THINGS_TO_DO_WORLDWIDE,
					)}
				/>
			</LazyComponent>
			<Conditional if={!lang || lang === DEFAULT_LANG}>
				<SpaceBlock space={2} />
				<LazyComponent placeHolderHeight='27rem'>
					<HowHOWorksCarouselSlice
						isMobile
						sectionViewedEvent={
							ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED
						}
					/>
				</LazyComponent>
				<SpaceBlock space={3} />
			</Conditional>
			<LazyComponent placeHolderHeight='38rem'>
				<ReviewsSection
					isMobile
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.REVIEWS,
					)}
				/>
			</LazyComponent>
			<LazyComponent placeHolderHeight='14rem'>
				<PartnersSection
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.BEST_PARTNERS,
					)}
					isMobile={true}
				/>
			</LazyComponent>
			<LazyComponent placeHolderHeight='17rem'>
				<ThingsToDoSection
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					lang={lang}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.BROWSE_BY_THEMES,
					)}
					isMobile
					mwebPagePadding='16px'
				/>
			</LazyComponent>

			<LazyComponent>
				<DownloadAppSection />
			</LazyComponent>
			<LazyComponent>
				<WhyHeadoutStrip />
			</LazyComponent>
		</div>
	);
};

export default HomePage;
