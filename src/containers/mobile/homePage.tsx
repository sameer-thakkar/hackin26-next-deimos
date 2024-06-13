import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import WhyHeadoutSection from 'Components/common/globalHeadoutPerksSection';
import Heading from 'Components/common/heading';
import ImagePromoBanner from 'Components/common/imagePromoBanner';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import PageLoader from 'Components/common/pageLoader';
import StaticBanner from 'Components/common/staticBanner';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import DownloadSection from 'Components/mobile/downloadSection';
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

import { ANALYTICS_EVENTS, HOME_PAGE } from 'Constants/analytics';
import {
	BANNER_HOMEPAGE_MOBILE,
	BANNER_IMAGE_URLS_MOBILE,
	DISNEYLAND_PARIS_PROMO,
	GLOBAL_CITY_CODE,
	HOME_PAGE_CONTENT_START_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import RecentlyViewedProductList from './recentlyViewedListWrapper';

const ReviewsSection = dynamic(
	() => import('Components/mobile/globalReviewSection'),
	{
		ssr: false,
	},
);

const PartnersSection = dynamic(
	() => import('Components/common/partnersSection'),
	{
		ssr: false,
	},
);

const MembershipFlowHandler = dynamic(() =>
	import('Containers/common/MembershipFlowHandler').then(
		module => module.MembershipFlowHandler,
	),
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
        margin 0 1.5rem;
    }
`;

const StyledHeading = styled.div`
	padding: 0 1.5rem;
	margin-bottom: 1.5rem;
	max-width: 75%;
	h2 {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

type HomePageProps = {
	paramLang?: string;
	host?: string;
};

class HomePage extends React.Component<HomePageProps> {
	componentDidMount() {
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

		if (!citiesMap) return <PageLoader />;
		const { query } = location;
		const { lang } = query;
		return (
			<HomePageWrapper className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<StaticBanner banner={BANNER_HOMEPAGE_MOBILE} />
				<MembershipFlowHandler isDesktop={false} />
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
							<LH2>{strings.HOME_PAGE.CITIES_HEADING}</LH2>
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

				<Conditional if={!lang || lang === 'en'}>
					<TrackScrollIntoView
						callback={trackSectionViews(
							ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
							HOME_PAGE.PROMO_BANNER.DISNEYLAND_PARIS,
						)}
					>
						<div className='image-promo-container'>
							<ImagePromoBanner
								onBannerClick={() =>
									trackEvent({
										eventName:
											ANALYTICS_EVENTS.HOME_PAGE
												.CTA_CLICKED,
										'CTA Type': 'Banner',
										Label: 'Book Now',
										Section:
											HOME_PAGE.PROMO_BANNER
												.DISNEYLAND_PARIS,
									})
								}
								tgid={DISNEYLAND_PARIS_PROMO.TGID}
								lang={lang}
								imageUrl={
									DISNEYLAND_PARIS_PROMO.BANNER_IMAGE_URL
										.MOBILE
								}
								imageAlt={
									DISNEYLAND_PARIS_PROMO.BANNER_ALT_TEXT
								}
								height={400}
								width={327}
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
							<LH2 className={'heading-text'}>
								{strings.CTP_CFP_HEADOUT_PICKS.title}
							</LH2>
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
				<Conditional if={!lang || lang === 'en'}>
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
				/>
				<DownloadSection />
				<WhyHeadoutStrip />
			</HomePageWrapper>
		);
	}
}

const connectPage = connect(mapStateToProps, mapDispatchToProps);

const createHomePage = (comp: any) => connectPage(comp);

export default createHomePage(HomePage);
