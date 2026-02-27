import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Text } from '@headout/eevee';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import DownloadAppSection from 'Components/common/downloadAppSection';
import WhyHeadoutSection from 'Components/common/globalHeadoutPerksSection';
import Heading from 'Components/common/heading';
import LazyComponent from 'Components/common/lazyComponent';
import { SpaceBlock } from 'Components/common/spaceBlock';
import StaticBanner from 'Components/common/staticBanner';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import RevampedProductCardGrid from 'Components/mobile/revampedProductCardGrid';
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';

import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	mapDispatchToProps,
	mapStateToProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	HOME_PAGE,
} from 'Constants/analytics';
import {
	BANNER_HOMEPAGE_MOBILE,
	BANNER_IMAGE_URLS_MOBILE,
	DEFAULT_LANG,
	GLOBAL_CITY_CODE,
	HOME_PAGE_CONTENT_START_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import RecentlyViewedProductList from './recentlyViewedListWrapper';

const HowHOWorksCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarousel" */ 'Components/common/HowHOWorksCarousel'
	).then(mod => mod.HowHOWorksCarousel),
);

const HomepagePromoBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'HomepagePromoBanner' */ 'Components/common/HomepagePromoBanner'
		),
	{ ssr: false },
);

const ReviewsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "reviews-section" */ 'Components/mobile/globalReviewSection'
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

/* Styled Components */
const HomePageWrapper = styled.div`
	.view-all-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		color: ${colors.GREY['44']};
	}

	.heading-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}

	.heading-desc-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['66']};
	}

	.feed-elements-heading.headout-picks-title {
		margin-top: 3rem;
	}

	.image-promo-container {
		margin: 1rem;
		display: flex;
		justify-content: center;
	}
`;

const StyledHeading = styled.div`
	padding: 0 1rem;
	margin-bottom: 1.5rem;
	max-width: 75%;
`;

type HomePageProps = {
	paramLang?: string;
	host?: string;
	onMountDispatch?: () => void;
};

class HomePage extends React.Component<HomePageProps> {
	componentDidMount() {
		const { onMountDispatch } = this.props;
		onMountDispatch?.();
		sendHomePageViewEvent();
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}

	getBanners = () =>
		BANNER_IMAGE_URLS_MOBILE.map(url => ({
			imageUrl: url,
			redirectUrl: '',
			imageHtml: '',
		}));

	trackBannerClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.HOME_PAGE.BANNER_CLICKED,
		});
	};

	render() {
		const {
			paramLang,
			// @ts-expect-error TS(2339): Property 'cityCodes' does not exist on type 'Reado... Remove this comment to see the full error message
			cityCodes,
			// @ts-expect-error TS(2339): Property 'citiesMap' does not exist on type 'Reado... Remove this comment to see the full error message
			citiesMap,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
			// @ts-expect-error TS(2339): Property 'headoutPicksProductIds' does not exist o... Remove this comment to see the full error message
			headoutPicksProductIds,
			// @ts-expect-error TS(2339): Property 'location' does not exist on type 'Readon... Remove this comment to see the full error message
			location,
		} = this.props;

		if (!citiesMap) return <BrandLoader isLoading />;
		const { query } = location;
		const { lang } = query;
		return (
			<HomePageWrapper className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<StaticBanner banner={BANNER_HOMEPAGE_MOBILE} />
				<div id={HOME_PAGE_CONTENT_START_ID} />
				<WhyHeadoutSection />
				<RecentlyViewedProductList
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.RECENTLY_VIEWED,
					)}
					lang={paramLang}
				/>
				<TrackScrollIntoView
					callback={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.TOP_DESTINATIONS,
					)}
				>
					<div className='feed-container no-top-padding core-section-header-container'>
						<StyledHeading>
							<Text as='h2' textStyle={'heading.regular'}>
								{strings.HOME_PAGE.CITIES_HEADING}
							</Text>
						</StyledHeading>
						<HorizontalCityCardList
							paramLang={paramLang}
							cityCodes={cityCodes}
							citiesMap={citiesMap}
							// @ts-expect-error TS(2322): Type '{ paramLang: string | undefined; cityCodes: ... Remove this comment to see the full error message
							imageInView={4}
							showViewAll={true}
							showChevron={true}
							isHomePage
						/>
					</div>
				</TrackScrollIntoView>

				<Conditional if={!lang || lang === DEFAULT_LANG}>
					<TrackScrollIntoView
						callback={trackSectionViews(
							ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
							HOME_PAGE.PROMO_BANNER,
						)}
					>
						<div className='image-promo-container'>
							<HomepagePromoBanner
								onBannerClick={_event => {
									trackEvent({
										eventName:
											ANALYTICS_EVENTS.HOME_PAGE
												.CTA_CLICKED,
										[ANALYTICS_PROPERTIES.CTA_TYPE]:
											ANALYTICS_PROPERTIES.BANNER,
										[ANALYTICS_PROPERTIES.LABEL]:
											HOME_PAGE.PROMO_BANNER,
										[ANALYTICS_PROPERTIES.SECTION]:
											HOME_PAGE.PROMO_BANNER,
									});
								}}
							/>
						</div>
					</TrackScrollIntoView>
				</Conditional>

				<TrackScrollIntoView
					callback={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.TOP_RECOMMENDATIONS,
					)}
				>
					<div className='feed-container no-top-padding core-section-header-container'>
						<Heading className='feed-elements-heading headout-picks-title'>
							<Text as='h2' textStyle='heading.regular'>
								{strings.CTP_CFP_HEADOUT_PICKS.title}
							</Text>
						</Heading>
						<RevampedProductCardGrid
							productIds={headoutPicksProductIds}
							showCityName={false}
							horizontal={true}
							parentIdentifier={createSanitisedIdentifer(
								strings.CTP_CFP_HEADOUT_PICKS.title,
							)}
						/>
					</div>
				</TrackScrollIntoView>
				<TopAttractionSection
					lang={paramLang}
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.TOP_THINGS_TO_DO_WORLDWIDE,
					)}
				/>
				<Conditional if={!lang || lang === DEFAULT_LANG}>
					<SpaceBlock space={2} />
					<LazyComponent placeHolderHeight='417px'>
						<HowHOWorksCarousel isMobile />
					</LazyComponent>
					<SpaceBlock space={3} />
				</Conditional>
				<Conditional if={!lang || lang === DEFAULT_LANG}>
					<ReviewsSection
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
							HOME_PAGE.REVIEWS,
						)}
					/>
				</Conditional>
				<PartnersSection
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.BEST_PARTNERS,
					)}
					isMobile={true}
				/>
				<ThingsToDoSection
					// @ts-expect-error TS(2322): Type '{ isGlobalHomePage: true; cityCode: string; ... Remove this comment to see the full error message
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					lang={paramLang}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.BROWSE_BY_THEMES,
					)}
					isMobile
					mwebPagePadding='16px'
				/>

				<DownloadAppSection />
				<WhyHeadoutStrip />
			</HomePageWrapper>
		);
	}
}

const connectPage = connect(mapStateToProps, mapDispatchToProps);

const createHomePage = (comp: any) => connectPage(comp);

export default createHomePage(HomePage);
