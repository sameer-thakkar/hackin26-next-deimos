import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css as styledCss } from 'styled-components';
import { withZustandStore } from 'Zustand/hocs/withZustandStore';
import type { TProductMeetingPointDetailsSliceState } from 'Zustand/slices/productMeetingPointDetails/type';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Text } from '@headout/eevee';
import type { IItinerary } from '@headout/espeon/components/ItineraryV2';
import {
	getLanguage,
	getSupportedLanguage,
} from '@headout/espeon/constants/localisation';
import type { EReviewRatingFilter } from '@headout/espeon/types';
import { EReviewSortType } from '@headout/espeon/types';
import { getLocalizedCount } from '@headout/espeon/utils/number';
import { css } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import Calendar from 'Containers/common/calendar';
import ProductPageBase, {
	connectProductPage,
} from 'Containers/common/productPage';
import BreadCrumbs from 'Containers/mobile/breadCrumbs';

import AccordionContentSection from 'Components/common/accordionContentSection';
import { BrandLoader } from 'Components/common/brandLoader';
import { CalloutBannerTypes } from 'Components/common/callout/interface';
import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import DownloadAppSection from 'Components/common/downloadAppSection';
import HowHOWorksCarouselSlice from 'Components/common/howHOWorksCarouselSlice';
// used static import to prevent layout shift during autoscroll
import HtmlSection from 'Components/common/htmlSection';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RenderOneOf from 'Components/common/renderOneOf';
import { SpaceBlock } from 'Components/common/spaceBlock';
import type { SectionNavigatorItem } from 'Components/desktop/sectionNavigator/interface';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import ProductBannerCarousel from 'Components/mobile/productBannerCarousel';
import ProductBannerContent from 'Components/mobile/productBannerContent';
import ProductOverview from 'Components/mobile/productOverview';
import ReviewSection from 'Components/mobile/reviewSection';
import SimpleHeader from 'Components/mobile/simpleHeader';
import TopAttractionCarousel from 'Components/mobile/topAttractionCarousel';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';

import { Chevron } from 'Assets/commonSvgs';
import { LocationSvg, MapsIconSvg } from 'Assets/svg/product';
import { ChevronRight } from 'Assets/svg/productCard';

import {
	getExperiencePageEventCommonProperties,
	getPinnedReviewsCardTrackingContext,
	getPinnedReviewsTrackingContext,
	sendVariableToDataLayer,
	trackEvent,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getTotalGuestCount } from 'Utils/bookingUtils';
import { getAllPlacesToVisitURL } from 'Utils/categoryUtils';
import { getCityCountryCode, getCityCountryName } from 'Utils/cityUtils';
import { createSanitisedIdentifer, getAccordionIndex } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import {
	isCruisesItinerary as checkIfCruisesItinerary,
	isHOHOItinerary as checkIfHOHOItinerary,
} from 'Utils/itineraryUtils';
import { pickByKeys } from 'Utils/object';
import {
	checkIfMultiVariantComboProduct,
	getAddressAsString,
	getCancellationPolicyContent,
	getCashbackAmount,
	getPrimaryCategoryId,
	getPrimaryCategoryName,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	getPrimarySubCategoryId,
	getPrimarySubCategoryName,
	getTicketValidityContent,
	hasComboVariants,
	hasMultipleAvailableVariants,
	shouldShowEntitiesInBreadcrumbs,
} from 'Utils/productUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import { removeBodyScroll, smoothScroll } from 'Utils/scrollUtils';
import {
	getSourceFromUrl,
	getVariantFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';

import { updateUserAttributes } from 'Actions/user';
import type { TReviewMediasResponse } from 'ReduxTypes/review';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PRODUCT_PAGE,
} from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	BROADWAY_SECTION_STATES,
	EXPERIENCE_PAGE_CONTENT_START_ID,
	HIDE_CANCELLABLE_DESCRIPTOR_TGIDS,
	LANDMARK_MAP_MARKER_URL,
	LOCATION_MAP_SECTION_HASH,
	QUERY_PARAM,
	REVIEW_SECTION_HASH,
	REVIEWS_PAGINATION_LIMIT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const Alert = dynamic(
	() => import(/* webpackChunkName: 'Alert' */ 'Components/common/alert'),
);

const ProductPageContentSkeleton = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ProductPageContentSkeleton' */ 'Components/common/productPageContentSkeleton'
		),
);
const Summary = dynamic(
	() => import(/* webpackChunkName: 'Summary' */ 'Components/common/summary'),
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'thingsToDoSection' */ 'Components/common/thingsToDoSection'
		),
);
const ComboVariantCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ComboVariantCardList' */ 'Components/common/comboVariantCardList'
		),
);
const ContentBookButton = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ContentBookButton' */ 'Components/mobile/contentBookButton'
		),
);
const CustomHeader = dynamic(
	() =>
		import(
			/* webpackChunkName: 'customHeader' */ 'Components/mobile/customHeader'
		),
);
const ProductPageCardGrid = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ProductPageCardGrid' */ 'Components/mobile/productPageCardGrid'
		),
);
const SeatmapDateTimeSelectionDrawer = dynamic(
	() =>
		import(
			/* webpackChunkName: 'SeatmapDateTimeSelectionDrawer' */ 'Components/mobile/seatmapDateTimeSelectionDrawer'
		),
);

const OperatingHoursTable = dynamic(
	() => import('Components/mobile/operatingHoursTable'),
	{ ssr: true },
);

const BroadwayDateTimeSelectionDrawer = dynamic(
	() => import('Components/mobile/seatmapDateTimeSelectionDrawer/broadway'),
);

const ProductPriceSection = dynamic(
	() => import('Components/mobile/productPriceSection'),
);

const CashbackSwipesheet = dynamic(
	() => import('Components/mobile/cashbackSwipesheet'),
	{ ssr: false },
);
const CalloutBanner = dynamic(
	import(
		/* webpackChunkName: 'CalloutBanner' */ 'Components/common/callout/calloutBanner'
	),
);

const SectionNavigator = dynamic(
	import(
		/* webpackChunkName: 'SectionNavigator' */ 'Components/mobile/sectionNavigator'
	),
);

const LeafletMap = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LeafletMap' */
			'@headout/aer/src/molecules/LeafletMap'
		),
	{
		ssr: false,
	},
);
const ItineraryV2 = dynamic(() =>
	import(
		/* webpackChunkName: 'ItineraryV2' */ '@headout/espeon/components/ItineraryV2'
	).then(m => m.ItineraryV2),
);

const PinnedReviewsSection = dynamic(() =>
	import(
		/* webpackChunkName: 'PinnedReviewsSection' */ '@headout/espeon/components/ReviewsSection'
	).then(m => m.PinnedReviewsSection),
);
const ProductMeetingPointMap = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ProductMeetingPointMap' */ '@headout/espeon/components/common/ProductMeetingPointMap'
		).then(mod => mod.ProductMeetingPointMap),
	{ ssr: false },
);

const whitelabelBreadCrumbStyle = css({ mb: '[6rem]' });

const ProductPageWrapper = styled.div<{
	$hasMachineTranslatedContent?: boolean;
}>`
	position: relative;
	width: 100%;
	margin: auto;
	margin-top: -3.5rem;
	overflow-x: hidden;
	background: white;

	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};

	#short-summary-section {
		padding-bottom: 1.5rem;
		${({ $hasMachineTranslatedContent }) =>
			!$hasMachineTranslatedContent &&
			styledCss`
				border-bottom: 1px solid ${colors.GREY.E2};
			`}
	}

	.bread-crumb-container {
		margin: 0 0 1.5rem;
	}

	.itinerary-section {
		max-width: calc(100vw - 2rem);
	}

	.accordion-content .heading {
		margin-top: 0;
	}
`;

const BannerContainer = styled.section`
	position: relative;
`;

const BannerGradient = styled.div`
	position: fixed;
	background: ${colors.DARK_PURPLE_BANNER_BG};
	background: linear-gradient(
		177deg,
		rgba(21, 1, 42, 0.8) 2.81%,
		rgba(21, 1, 42, 0) 75%
	);
	height: 3.5rem;
	width: 100%;
	z-index: 1;
	top: 0;
`;

const ProductWrapper = styled.div`
	padding: 1rem;
	position: relative;
	background-color: white;

	.top-attractions-carousel-wrapper,
	.circular-categories-container {
		margin: 0 -1rem;

		.view-all-link-wrapper {
			right: 0;
			top: 0.25rem;
		}
	}

	.circular-categories-container {
		margin-top: 1.5rem;
	}

	padding-top: 0.75rem;

	.inclusions .content-body ul {
		list-style: none;
		padding-left: 0;

		li {
			position: relative;
			padding-left: 1.8rem;

			&::before {
				content: url('/static/svg/tick-mobile.svg');
				position: absolute;
				margin-top: 0.1rem;
				left: 0;
			}
		}
	}

	.exclusions .content-body ul {
		list-style: none;
		padding-left: 0;

		li {
			position: relative;
			padding-left: 1.8rem;

			&::before {
				content: url('/static/svg/close-mobile.svg');
				margin-top: 0.1rem;
				position: absolute;
				left: 0;
			}
		}
	}

	.reviews-section {
		.content-body {
			max-width: calc(100vw - 2rem);
		}

		.review-banner {
			margin-left: -1rem;
		}
	}

	&:has(.mtc-callout) {
		details:first-of-type > summary {
			margin-top: 1.5rem;
		}
	}
`;

const ContentOverlay = styled.div`
	position: fixed;
	height: 100%;
	width: 100%;
	top: 0;
	/**
	 * because of the z-index of the header (100001)
	 * we need to set a higher z-index
	*/
	z-index: 100002;
	background: white;

	.header-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const ContentOverlayWrapper = styled.div`
	display: flex;
	flex-direction: column;
	height: 100%;

	.black-header {
		color: #fff;
		background: #000;
		box-shadow: none;

		svg {
			fill: white;
		}
	}
`;

const OverlayBodyContainer = styled.div`
	flex: 1;
	overflow: hidden;
	overflow-y: scroll;
	padding-top: 1rem;
`;

const OverlayFooterContainer = styled.div`
	box-shadow: 0 -2.5px 12.5px 0 rgba(0, 0, 0, 0.08);
`;

const ReviewOverlayWrapper = styled.div`
	padding: 0 1rem 1rem;
	z-index: 101;
	background-color: white;
`;

const FeedSectionContainer = styled.div`
	display: ${({
		// @ts-expect-error TS(2339): Property 'isInWebviewMode' does not exist on type ... Remove this comment to see the full error message
		isInWebviewMode,
	}) => (isInWebviewMode ? 'none' : 'block')};
	margin-top: 3rem;
	position: relative;
`;

const FeedSectionHeader = styled.div`
	margin-bottom: 0.75rem;
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: center;

	.view-all-link-container {
		display: flex;
		justify-content: center;
		align-items: center;

		.view-all-link-text {
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		}

		svg {
			margin-left: 0.25rem;
			width: 0.75rem;
			height: 0.75rem;
		}

		@media (max-width: 768px) {
			min-width: 3.75rem;
		}
	}
`;

const FeedSectionTitle = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};

	@media (min-width: 768px) {
		max-width: calc(100vw - 8.25rem);
	}
`;

const getBookMapCTALangMap = () => {
	const langMap = ['fr', 'de', 'it', 'nl', 'pt']
		.map((lang, index, arr) => {
			const isLast = index === arr.length - 1;
			return `&.lang-${lang}:not(:has(.discount-tag))${
				!isLast ? ',' : ''
			}`;
		})
		.join('\n');

	return `${langMap} {
		button {
			padding: 6px 16px 6px;

			span {
				font-size: 0.875rem;
				line-height: 1rem;
				text-align: center;
			}

			&::before,
			&::after {
				content: '\x00a0';
				display: inline-block;
				width: 100%;
				word-break: break-all;
			}
		}
	}`;
};

const BookNowCTA = styled.div`
	position: fixed;
	left: 0;
	bottom: 0;
	width: 100%;
	z-index: 97;

	.book-cta {
		z-index: 2;
		position: relative;
		display: flex;
		padding: 0.75rem 1rem 0.75rem;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		row-gap: 1rem;
		background-color: ${colors.WHITE};
		box-shadow: 0 -0.125rem 0.75rem rgba(84, 84, 84, 0.1);

		.product-price-section,
		.btn-wrapper {
			flex-grow: 1;

			&:has(.discount-tag) {
				flex-basis: 100%;
			}
		}
	}

	${getBookMapCTALangMap()}
`;

const MapOverlayWrapper = styled.div`
	height: calc(100vh - 3.125rem);
	width: 100%;
	position: absolute;

	.leaflet-tooltip {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		color: ${colors.BLACK};
	}

	.leaflet-control-attribution {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	}
`;

const MapSectionWrapper = styled.div`
	position: absolute;
	bottom: 6rem;
	padding: 1rem;
	width: 100%;
	z-index: 400;
`;

const MapDetailsContent = styled.div`
	width: 100%;
	height: 100%;
	padding: 1.25rem;
	background-color: #ffffff;
	position: relative;
	z-index: 10;
	box-shadow: 0 2.5px 12.5px 0 rgba(0, 0, 0, 0.08);
	display: flex;
	flex-direction: column;
	border-radius: 0.25rem;

	p {
		margin: 0;
	}

	.details-content-address {
		p {
			font-size: 0.875rem;
			text-align: left;
		}
	}

	svg {
		width: 0.9375rem;
	}
`;

const DetailsContentMarker = styled.div`
	margin: 0.25rem 0.625rem 0;
	display: flex;
	align-items: flex-start;

	svg {
		margin-top: 0.375rem;
		margin-right: 0.5rem;
		width: 0.9375rem;
		min-width: 0.9375rem;
		height: 0.9375rem;
	}
`;

const ViewInMapsWrapper = styled.div`
	color: ${colors.BEACH1};
	margin-left: auto;
	display: flex;
	align-items: center;
	font-weight: 400;
`;

const MapsIconSvgWrapper = styled.div`
	display: inline-block;
	height: 0.875rem;
	width: 0.875rem;
	margin-right: 0.625rem;

	svg {
		fill: ${colors.BEACH1};
		height: 100%;
		width: 100%;
	}
`;

const VariantListHeading = styled.div`
	margin-bottom: 1.5rem;
	margin-top: 1.75rem;
	scroll-margin-top: 5rem;
`;

class ProductPageElements extends ProductPageBase {
	static propTypes = {
		product: PropTypes.object, // product might not exist on navigation from one product to another
		reviews: PropTypes.object,
		topReviews: PropTypes.object,
		currentCity: PropTypes.object,
		similarProductIds: PropTypes.object,
		citiesMap: PropTypes.object,
		params: PropTypes.object,
		location: PropTypes.object,
		host: PropTypes.string,
	};

	lastScrollY = 0;
	isScrollingDown = true;
	floatingSectionNavigatorObserver: IntersectionObserver | null = null;
	cancellationInsuranceABTestingVariant: string | null = null;
	pinnedReviewsExperimentVariant: string | null = null;

	state = {
		overlayVisible: false,
		overlayHeader: 'header stuff',
		overlayBody: 'body stuff',
		overlayFooter: null,
		overlayHeaderClass: '',
		showPushNotification: false,
		openNextStepModal: false,
		nextStepCTAClicked: false,
		showLoaderView: false,
		showMoreReviewsClickCount: 0,
		showAppOnlyPopup: false,
		isSwitchedToOriginalLang: false,
		isContentTranslating: false,
		showMachineTranslatedCalloutBanner: false,
		isSectionNavigatorInitialized: false,
		navigatorSections: [] as SectionNavigatorItem[],
		isStickySectionNavigationObservableInitialized: false,
		isItinerarySwipeSheetOpen: false,
		selectionStage: BROADWAY_SECTION_STATES.DEFAULT,
		userReviews: [],
		reviewRatingFilter: null,
		reviewSortType: EReviewSortType.MostRelevant,
		mediaFilter: false,
		showInitialReviewProps: true,
		hasScrolled: false,
		shouldAutoFetch: false,
	};

	componentDidMount() {
		const { location, product, router } = this.props;
		if (getVariantFromUrl(location) === 'UNSELECTED') {
			if (checkIfMultiVariantComboProduct(product)) {
				this.scrollToVariantSection();
			}
			removePageQuery(QUERY_PARAM.VARIANT_ID);
		}

		const userReviews = getReviewsWithImageUrls(this.props.reviews);

		this.setState({ userReviews }, () => {
			if (router.asPath.includes(REVIEW_SECTION_HASH)) {
				// render reviews drawer if reviews hash is present in the url
				this.renderOverlay('reviews');
			}
		});

		this.setMachineTranslateCalloutBannerVisibility();
		this.sendAnalyticsEvents();
	}

	componentDidUpdate(prevProps: any) {
		const { product, router, lang, reviews } = this.props;
		const {
			product: prevProduct,
			router: prevRouter,
			lang: prevLang,
			reviews: prevReviews,
		} = prevProps;

		// Sync userReviews from props when parent passes new reviews (e.g. on language change)
		if (reviews !== prevReviews && reviews) {
			const userReviews = getReviewsWithImageUrls(reviews);
			this.setState({ userReviews }, () => {
				if (
					this.state.overlayVisible &&
					router.asPath.includes(REVIEW_SECTION_HASH)
				) {
					this.renderOverlay('reviews');
				}
			});
		}

		if (product && product?.flowType !== prevProduct?.flowType)
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.FLOW_TYPE,
				value: getAnalyticsFlowType(product),
			});

		if (router.asPath !== prevRouter.asPath) {
			if (router.asPath.includes(REVIEW_SECTION_HASH)) {
				this.renderOverlay('reviews');
			} else if (router.asPath.includes(LOCATION_MAP_SECTION_HASH)) {
				this.renderOverlay('map');
			} else {
				removeBodyScroll(false);
				this.setState({
					overlayVisible: false,
					showInitialReviewProps: true,
					shouldAutoFetch: false, // Reset when overlay closes
				});
			}
		}

		if (lang !== prevLang && this.state.isSectionNavigatorInitialized) {
			// Regenerate navigation sections when language changes
			// Use requestAnimationFrame to ensure DOM has updated with new translations
			requestAnimationFrame(() => {
				const navigatorSections = this.generateNavigationSections();
				this.setState({ navigatorSections });
			});
		}

		if (product) this.initialiseSectionNavigator();

		if (!checkIfMultiVariantComboProduct(product)) {
			this.handleAutoScrollToSection();
		}
	}

	componentWillUnmount() {
		removeBodyScroll(false);
		this.setLoaderView(false);
	}

	initialiseSectionNavigator = () => {
		const { isSectionNavigatorInitialized } = this.state;

		if (!isSectionNavigatorInitialized) {
			const navigatorSections = this.generateNavigationSections();
			this.setState((prevState: any) => ({
				...prevState,
				isSectionNavigatorInitialized: true,
				navigatorSections,
			}));
		}
	};

	trackShowMoreReviewsClicks = () => {
		const { product } = this.props;
		const clickCount = this.state.showMoreReviewsClickCount + 1;

		this.setState(() => ({
			showMoreReviewsClickCount: clickCount,
		}));
		trackEvent({
			eventName: 'Show More Reviews Clicked',
			'Click Count': clickCount,
			...getExperiencePageEventCommonProperties(product),
		});
	};

	onOverlayCloseClick = () => {
		this.props.router.back();
	};

	handleNextStepModalClick = (val: boolean) => {
		this.setState({
			nextStepCTAClicked: val,
		});
	};

	handleReviewFilterChange = (filter: EReviewRatingFilter | null) => {
		this.setState({
			reviewRatingFilter: filter,
		});
	};

	handleReviewSortChange = (sort: EReviewSortType | null) => {
		this.setState({
			reviewSortType: sort,
		});
	};

	handleMediaFilterChange = (hasMediaFilter: boolean) => {
		this.setState({
			mediaFilter: hasMediaFilter,
		});
	};

	handleReviewsDataChange = (reviews: TReviewMediasResponse['items']) => {
		this.setState({
			userReviews: reviews,
		});
	};

	scrollToSection = (element: HTMLElement) => {
		const headerOffset = 80;

		const elementPosition = element.getBoundingClientRect().top;
		const offsetPosition = elementPosition + window.scrollY - headerOffset;
		setTimeout(() => {
			window.scrollTo({
				top: offsetPosition,
				behavior: 'smooth',
			});
			this.setState({ hasScrolled: true });
		}, 0);
		return;
	};

	handleAutoScrollToSection = () => {
		const { location } = this.props;
		const { hasScrolled } = this.state;
		const { search } = location;

		if (!hasScrolled && search.includes('scrollTo')) {
			const searchParams = new URLSearchParams(search);
			const sectionId = searchParams.get('scrollTo');
			if (!sectionId) return;

			// Special handling for highlights section to show both pinned reviews and highlights
			if (sectionId === strings.PP_HEADING_HIGHLIGHTS) {
				const pinnedReviewsElement = document.getElementById(
					strings.PP_PINNED_REVIEWS_SECTION,
				);

				if (pinnedReviewsElement) {
					this.scrollToSection(pinnedReviewsElement);
					return;
				}
			}
			const scrollElement = document.getElementById(sectionId);
			if (scrollElement) {
				this.scrollToSection(scrollElement);
			}
		}
	};

	getBanners = () => {
		const { product } = this.props;
		const { imageUploads } = product;
		return imageUploads.map((image: any) => ({
			imageUrl: image?.url,
			redirectUrl: '',
			imageHtml: '',
			alt: image?.alt,
		}));
	};

	setLoaderView = (val: any) => {
		this.setState({
			showLoaderView: val,
		});
	};

	// @ts-expect-error TS(7006): Parameter 'header' implicitly has an 'any' type.
	setOverlay = (header, body, footer, headerClass = '') => {
		document.body.style.overflow = 'hidden';
		this.setState({
			overlayVisible: true,
			overlayHeader: header,
			overlayBody: body,
			overlayFooter: footer,
			overlayHeaderClass: headerClass,
		});
	};

	renderMapOverlay = () => {
		const { product } = this.props;
		// product might not exist on navigation from one product to another
		if (!product) {
			return;
		}
		const { startLocation } = product;
		const { longitude, latitude } = startLocation;
		const header = (
			<SimpleHeader
				className='header-title'
				text={strings.PP_HEADING_WHERE}
			/>
		);
		const address = getAddressAsString(product);
		const body = (
			<MapOverlayWrapper>
				<LeafletMap
					showZoomControls={'bottomright'}
					maxZoomLevel={18}
					minZoomLevel={10}
					markers={[
						{
							title: address,
							position: {
								lat: latitude,
								lng: longitude,
							},
							icon: {
								iconUrl: LANDMARK_MAP_MARKER_URL,
								iconSize: [45, 50],
								iconAnchor: [22, 38],
								tooltipAnchor: [0, 8],
							},
						},
					]}
				/>
				<MapSectionWrapper>
					<MapDetailsContent onClick={this.renderMapOverlay}>
						<DetailsContentMarker>
							<LocationSvg />
							<DangerousHTML
								className='details-content-address'
								html={`<p>${address}</p>`}
							/>
						</DetailsContentMarker>

						<ViewInMapsWrapper
							onClick={() => {
								window.open(
									`https://www.google.com/maps/place/${latitude}+${longitude}/@${latitude},${longitude},12z`,
								);
							}}
						>
							<MapsIconSvgWrapper>
								<MapsIconSvg />
							</MapsIconSvgWrapper>
							<span>{strings.PP_LABEL_VIEW_GMAP}</span>
						</ViewInMapsWrapper>
					</MapDetailsContent>
				</MapSectionWrapper>
			</MapOverlayWrapper>
		);

		this.setOverlay(header, body, null);
	};

	renderReviewsOverlay = () => {
		// TODO: This is the only reason why I have to stick with review api still being fetched in common
		// for every page (desktop, amp and mobile). This needs to be transitioned to a async fetch when overlay is opened.
		const { product, lang } = this.props;
		this.trackShowMoreReviewsClicks();
		// product might not exist on navigation from one product to another
		if (!product) {
			return;
		}
		const { reviewsDetails } = product;
		const {
			reviewsCount,
			ratingsCount,
			averageRating,
			ratingsSplit,
			reviewCountries,
		} = reviewsDetails;
		const kFormattedRatingsCount = getLocalizedCount(
			ratingsCount,
			getLanguage(lang),
		);

		const header = (
			<SimpleHeader
				className='header-title'
				text={strings.formatString(
					strings.REVIEWS.plural + ` (${kFormattedRatingsCount})`,
				)}
			/>
		);

		const body = (
			<ReviewOverlayWrapper>
				<ReviewSection
					userReviews={this.state.userReviews}
					initialReviewRatingFilter={
						this.state.showInitialReviewProps
							? this.state.reviewRatingFilter
							: null
					}
					initialReviewSortType={
						this.state.showInitialReviewProps
							? this.state.reviewSortType
							: EReviewSortType.MostRelevant
					}
					initialMediaFilter={
						this.state.showInitialReviewProps
							? this.state.mediaFilter
							: false
					}
					averageRating={averageRating}
					collapsed={false}
					compactHeader
					reviewsCount={reviewsCount}
					ratingsCount={ratingsCount}
					ratingsSplit={ratingsSplit}
					reviewCountries={reviewCountries}
					trackShowMoreReviewsClicks={this.trackShowMoreReviewsClicks}
					showSortOption={true}
					sortType={strings.MOST_RELEVANT}
					product={product}
					currentLanguage={this.props.lang}
					paginationStep={REVIEWS_PAGINATION_LIMIT}
					shouldAutoFetchOnOpen={this.state.shouldAutoFetch}
				/>
			</ReviewOverlayWrapper>
		);

		this.setOverlay(header, body, null);
	};

	renderOverlay = (type: 'map' | 'reviews') => {
		if (type === 'map') {
			this.renderMapOverlay();
		} else if (type === 'reviews') {
			this.renderReviewsOverlay();
		}
	};

	showOverlay = (type: 'map' | 'reviews') => {
		const { router } = this.props;

		const currentURL = new URL(router.asPath, window.location.origin);
		currentURL.hash =
			type === 'reviews'
				? REVIEW_SECTION_HASH
				: LOCATION_MAP_SECTION_HASH;
		router.push(currentURL.toString(), currentURL.toString(), {
			shallow: true,
			scroll: false,
		});
	};

	showAddress = () => {
		const { product, zState } = this.props;
		if (!product) return;

		const productMeetingPointDetails =
			zState.productMeetingPointDetails[String(product?.id)] ?? null;

		return (
			<AccordionContentSection
				containerDataQAMarker='qaid-product-page-where-section'
				heading={strings.PP_HEADING_MEETING_POINT}
				sectionLabel={PRODUCT_PAGE.PP_HEADING_MEETING_POINT}
				trackSectionViews={this.trackSectionViews}
				trackSectionClick={this.trackSectionInteraction}
				onRegisterExpand={this.handleRegisterSectionExpand}
				onDeregisterExpand={this.handleDeregisterSectionExpand}
				isAccordionPanelOpen
			>
				<Conditional if={!!productMeetingPointDetails}>
					<ProductMeetingPointMap
						coordinates={
							productMeetingPointDetails?.location?.coordinates
						}
						address={productMeetingPointDetails?.location?.address}
						radius={productMeetingPointDetails?.location?.radius}
						displayConfig={
							productMeetingPointDetails?.displayConfig
						}
						text={productMeetingPointDetails?.localisedCopy}
						isMobile={true}
						placeId={productMeetingPointDetails?.location?.placeId}
						mapInteractionBlockingOverlayText={
							strings.MAP_INTERACTION_BLOCKING_OVERLAY_TEXT
						}
					/>
				</Conditional>
			</AccordionContentSection>
		);
	};

	sendAnalyticsEvents = () => {
		let { product, currentCity, inventoryData } = this.props;

		// product might not exist on navigation from one product to another
		if (!product || !currentCity) return;

		const { id } = product;
		const { displayName: cityName, cityCode: currentCityCode } =
			currentCity;
		const primaryCollectionName = getPrimaryCollectionName(product);
		const primaryCollectionId = getPrimaryCollectionId(product);
		const isOpenDated = isTourGroupOpenDated(product);
		const isMultiVariant = hasMultipleAvailableVariants(product);
		let flowType;

		if (isOpenDated) {
			flowType = isMultiVariant
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		} else {
			flowType = inventoryData ? getAnalyticsFlowType(product) : null;
		}

		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.PRIMARY_COLLECTION_NAME,
			value: primaryCollectionName,
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.PRIMARY_COLLECTION_ID,
			value: primaryCollectionId,
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.HAS_COMBO_VARIANTS,
			value: hasComboVariants(product),
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.FLOW_TYPE,
			value: flowType,
		});
		trackEvent({
			eventName: 'Experience Page Loaded',
			...getExperiencePageEventCommonProperties(product, currentCityCode),
		});
		updateUserAttributes({
			lastCityViewed: cityName,
			lastProductViewed: id,
		});
	};

	variantSection = React.createRef();

	scrollToVariantSection = () => {
		const variantSectionNode = this.variantSection.current;
		const { product, inventoryData } = this.props;
		const { id } = product;
		if (inventoryData)
			trackEvent({
				eventName: 'Select Tickets CTA Clicked',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
			});
		// avoiding Element.scrollIntoView ATM, since easing is not supported on Safari.
		smoothScroll(variantSectionNode, 500, () => {}, null, false, 150);
	};

	trackVariantSelection = ({ id, variantId }: any) => {
		const { product } = this.props;
		trackEvent({
			eventName: 'Experience Variant Selected',
			'Tour Group ID': id,
			'Variant ID': variantId,
			'Flow Type': getAnalyticsFlowType(product),
		});
	};

	trackExperienceImageScrolled = (index: any, trigger?: 'User') => {
		trackEvent({
			eventName: 'Experience Page Image Scrolled',
			Ranking: Number(index),
			...getExperiencePageEventCommonProperties(this.props.product),
			...(trigger && {
				'Triggered By': trigger,
			}),
		});
	};

	trackExperienceRatingsClicked = () => {
		trackEvent({
			eventName: 'Ratings Widget Clicked',
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackImageGalleryTypeChange = (
		galleryType: 'Headout Gallery' | 'Guest Snapshots',
	) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.IMAGE_GALLERY.OPENED,
			[ANALYTICS_PROPERTIES.TAB_STATE]: galleryType,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackImageGalleryMediaClick = (
		galleryType: 'Headout Gallery' | 'Guest Snapshots',
		isVideo: boolean,
	) => {
		trackEvent({
			eventName: 'Image Gallery Media Clicked',
			[ANALYTICS_PROPERTIES.TAB_STATE]: galleryType,
			'Is Video': isVideo,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackMissingInformation = (missingInfo: any) => {
		trackEvent({
			eventName: 'Missing Any Information Clicked',
			'Missing Information': missingInfo,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackSectionViews = (
		sectionName: string,
		expanded: boolean,
		target: EventTarget,
	) => {
		const index = getAccordionIndex({
			target,
			selector: '.accordion-content',
		});
		if (index === -1) return;

		trackEvent({
			eventName: 'Experience Page Section Viewed',
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
			[ANALYTICS_PROPERTIES.EXPANDED]: expanded,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};
	trackSectionInteraction = ({
		accordionState: action,
		extractedHeading,
		target,
	}: {
		accordionState: boolean;
		extractedHeading: string;
		target: EventTarget;
	}) => {
		const index = getAccordionIndex({
			target,
			selector: '.accordion-content',
		});
		if (index === -1) return;
		trackEvent({
			eventName: 'Experience Page Section Clicked',
			[ANALYTICS_PROPERTIES.SECTION]: extractedHeading,
			[ANALYTICS_PROPERTIES.ACTION]: !action ? 'Open' : 'Close',
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};

	trackExperienceVideoViewed = () => {
		trackEvent({
			eventName: 'Experience Page Video Viewed',
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackCashbackDrawerOpened = () => {
		trackEvent({
			eventName: 'Tooltip Viewed',
			[ANALYTICS_PROPERTIES.TOOLTIP_TYPE]: 'cashback',
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackFloatingNavigatorItemClicked = (section: string) => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.EXPERIENCE_PAGE
					.STICKY_SECTION_NAVIGATION_OPTION_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION_NAVIGATION_OPTION_TYPE]: section,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackFloatingNavigatorClicked = () => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.EXPERIENCE_PAGE.FLOATING_ACTION_BUTTON_CLICKED,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	isInWebviewMode = () => {
		const { location } = this.props;
		const isInWebviewMode = getSourceFromUrl(location) === 'app';

		return isInWebviewMode;
	};

	showRatingReviewOverlay = () => {
		this.setState({
			showInitialReviewProps: false,
			shouldAutoFetch: false, // Not from "show more reviews" CTA
		});
		this.showOverlay('reviews');
	};

	// Handler for when "show more reviews" CTA is clicked in VerticalReviewsSection
	handleShowMoreClickFromVerticalReviews = () => {
		this.setState({
			shouldAutoFetch: true,
		});
		this.showOverlay('reviews');
	};

	render() {
		const {
			product,
			lang,
			reviews,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
			similarProductIds,
			// @ts-expect-error TS(2339): Property 'cookies' does not exist on type 'Readonl... Remove this comment to see the full error message
			cookies,
			setBookingVariantId,
			variantId,
			// @ts-expect-error TS(2339): Property 'currentPage' does not exist on type 'Rea... Remove this comment to see the full error message
			currentPage,
			query,
			location,
			// @ts-expect-error TS(2339): Property 'collectionIds' does not exist on type 'R... Remove this comment to see the full error message
			collectionIds,
			currentCity,
			// @ts-expect-error TS(2339): Property 'nearByCityCodes' does not exist on type ... Remove this comment to see the full error message
			nearByCityCodes,
			citiesMap,
			// @ts-expect-error TS(2339): Property 'categoriesAndSubCategoriesInfo' does not... Remove this comment to see the full error message
			categoriesAndSubCategoriesInfo,
			booking,
			inventoryData,
			langDisplayName,
			poiInfo,
			itineraryData,
			isBot,
			pinnedReviews,
			pinnedReviewsConfig,
			zState: { productMeetingPointDetails },
		} = this.props;

		const productMeetingPointDetailsData =
			productMeetingPointDetails[String(product?.id)] ?? null;
		const hideHeadoutCarousel = this.props.hideHeadoutCarousel ?? false;
		const isExternalWhitelabelHost = isExternalWhitelabel({
			host: this.props.host,
		});
		const hideDownloadSection = this.props.hideDownloadSection ?? false;
		const {
			overlayVisible,
			overlayHeaderClass,
			overlayHeader,
			overlayBody,
			overlayFooter,
			showLoaderView,
			nextStepCTAClicked,
			isSwitchedToOriginalLang,
			showMachineTranslatedCalloutBanner,
			navigatorSections,
			isItinerarySwipeSheetOpen,
		} = this.state;
		if (!product || !reviews || showLoaderView) {
			return <BrandLoader isLoading />;
		}
		const {
			id,
			name,
			summary,
			shortSummary,
			highlights,
			faq,
			adhoc,
			ticketDeliveryInfo: ticketInfo,
			inclusions,
			exclusions,
			additionalInfo,
			imageUploads = [],
			variants,
			reviewsDetails,
			vendorSanitaryInfo,
			vendorSanitaryImages,
			topReviews,
			cancellationPolicyV2: cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
			experienceVideo = {},
			currency,
			listingPrice,
			descriptors,
			primarySubCategory,
			allTags,
		} = product;

		const videoUrl = experienceVideo?.url;
		const topUserReviews = getReviewsWithImageUrls(topReviews);
		const {
			reviewsCount,
			ratingsCount,
			averageRating,
			ratingsSplit,
			showRatings,
			reviewCountries,
		} = reviewsDetails;
		const kFormattedRatingsCount = getLocalizedCount(
			ratingsCount,
			getLanguage(lang),
		);
		const disableTranslate = this.shouldDisableTranslate();
		const cancellationPolicyContent = getCancellationPolicyContent({
			cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
		});
		const hideCancellationPolicy =
			HIDE_CANCELLABLE_DESCRIPTOR_TGIDS.includes(String(id));
		const ticketValidityContent = getTicketValidityContent({
			ticketValidity,
		});
		const primaryCollectionId = getPrimaryCollectionId(product);
		const primaryCategoryId = getPrimaryCategoryId(product);
		const primarySubCategoryId = getPrimarySubCategoryId(product);
		const primaryCollectionName = getPrimaryCollectionName(product);
		const primaryCategoryName = getPrimaryCategoryName(product);
		const primarySubCategoryName = getPrimarySubCategoryName(product);
		const country = getCityCountryName(citiesMap, currentCity?.cityCode);
		const countryCode = getCityCountryCode(
			citiesMap,
			currentCity?.cityCode,
		);
		const { cityCode, displayName: cityDisplayName } = currentCity;
		const showTopAttractions = collectionIds?.filter(
			(id: number) => id !== primaryCollectionId,
		).length;
		const showOpSchedule =
			poiInfo?.length &&
			poiInfo.some((poiData: any) => poiData.operatingSchedules?.length);
		const cashbackAmount = getCashbackAmount(product, lang);
		const shouldShowRatings =
			!!ratingsCount && !!averageRating && showRatings;
		const shouldShowEntities = shouldShowEntitiesInBreadcrumbs({
			product,
			categoriesAndSubCategoriesInfo,
		});

		const topThingsToDoHeading = strings.formatString(
			strings.TOP_ATTRACTION.CITY,
			cityDisplayName,
		);

		const showItinerarySection = this.shouldShowItinerarySection();
		const isHOHOItinerary = itineraryData?.length
			? checkIfHOHOItinerary(itineraryData[0])
			: false;
		const isCruisesItinerary = itineraryData?.length
			? checkIfCruisesItinerary(itineraryData[0])
			: false;
		const showSummarySection = this.shouldShowSummarySection(summary);
		const itinerarySectionHeading = this.getItinerarySectionHeading();
		const isItineraryInPreviewMode = this.isItineraryInPreviewMode();
		const itineraryPreviewId = this.getItineraryPreviewId();
		const showMeetingPointSection =
			productMeetingPointDetailsData?.displayConfig?.showSection || false;
		const itineraryPortalContainer =
			typeof window !== 'undefined'
				? (document.getElementById(
						'itinerary-swipesheet',
				  ) as HTMLElement)
				: null;

		const variantListingPrice =
			booking?.selectedVariantId &&
			checkIfMultiVariantComboProduct(product)
				? variants?.find(
						(variant: any) =>
							variant?.id === booking?.selectedVariantId,
				  )?.listingPrice
				: null;
		const { exposeLoadMore = false, exposePinnedReviews = false } =
			pinnedReviewsConfig ?? {};

		const shouldShowPinnedReviews = pinnedReviews && exposePinnedReviews;

		const pinnedReviewsLabels = {
			...pickByKeys(strings, ['REVIEWS_SECTION']),
			REVIEW_CARD: {
				MODAL_TITLE: strings.REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE,
				VERIFIED_PARTNER_REVIEW:
					strings.REVIEWS_SECTION.VERIFIED_REVIEW,
				VERIFIED_BOOKING: strings.REVIEWS_SECTION.TRUST_VB_TAG,
				PARTNER_VERIFIED_TOOLTIP_TITLE:
					strings.REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_TITLE,
				PARTNER_VERIFIED_TOOLTIP_CONTENT:
					strings.REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_CONTENT,
				X_MORE: strings.PARTNER_INFO.X_MORE,
				READ_MORE: strings.READ_MORE,
				READ_LESS: strings.SEE_LESS,
				REVIEW_LOC: {
					VIEW_ORIGINAL: strings.REVIEW_LOC.VIEW_ORIGINAL,
					VIEW_ORIGINAL_NO_LANG:
						strings.REVIEW_LOC.VIEW_ORIGINAL_NO_LANG,
					TRANSLATE: strings.REVIEW_LOC.TRANSLATE,
					LANGUAGES: {
						EN: strings.REVIEW_LOC.LANGUAGES.EN,
						ES: strings.REVIEW_LOC.LANGUAGES.ES,
						FR: strings.REVIEW_LOC.LANGUAGES.FR,
						IT: strings.REVIEW_LOC.LANGUAGES.IT,
						DE: strings.REVIEW_LOC.LANGUAGES.DE,
						PT: strings.REVIEW_LOC.LANGUAGES.PT,
						NL: strings.REVIEW_LOC.LANGUAGES.NL,
					},
				},
			},
			formatString: strings.formatString,
		};

		const shouldNavigate = [
			BOOKING_FLOW_TYPE.COMBO,
			BOOKING_FLOW_TYPE.OPEN_DATED,
			BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER,
		].includes(product?.flowType);

		const isSeatmapFlow =
			product?.flowType === BOOKING_FLOW_TYPE.SEATMAP ||
			product?.flowType === BOOKING_FLOW_TYPE.EXTERNAL_SEATMAP;
		const isReservationFlow =
			product?.flowType === BOOKING_FLOW_TYPE.RESERVATION;

		const showSeatmapSelectionDrawer =
			nextStepCTAClicked && inventoryData && isSeatmapFlow;
		const showBroadwaySelectionDrawer =
			nextStepCTAClicked &&
			inventoryData &&
			isReservationFlow &&
			this.state.selectionStage != BROADWAY_SECTION_STATES.DEFAULT;

		const showCalendar =
			nextStepCTAClicked &&
			!showSeatmapSelectionDrawer &&
			!showBroadwaySelectionDrawer &&
			!shouldNavigate;

		const shouldShowBookNowCTA =
			((!nextStepCTAClicked || isSeatmapFlow || showCalendar) &&
				!isItinerarySwipeSheetOpen) ||
			isReservationFlow;

		return (
			<ProductPageWrapper
				$hasMachineTranslatedContent={
					showMachineTranslatedCalloutBanner
				}
				key='content-page'
			>
				<HelmetUtilities {...helmetFunctions} />

				<Conditional if={imageUploads.length > 0}>
					<BannerContainer>
						<BannerGradient />

						<ProductBannerCarousel
							videoUrl={videoUrl}
							imageUploads={imageUploads || []}
							reviews={reviews}
							primaryCollectionId={primaryCollectionId}
							countryCode={countryCode ?? ''}
							onSwipe={e => {
								const isManuallyTriggered =
									e.isScrollCustom !== null &&
									!e.isScrollCustom;

								if (isManuallyTriggered) {
									this.trackExperienceImageScrolled(
										e.index,
										'User',
									);
								}
							}}
							onGalleryMediaClick={
								this.trackImageGalleryMediaClick
							}
							onGalleryChange={this.trackImageGalleryTypeChange}
						/>

						<ProductBannerContent
							productName={name}
							primarySubCategory={primarySubCategory}
							allTags={allTags}
							reviewsDetails={reviewsDetails}
							descriptors={descriptors}
							lang={lang}
							trackWidgetClick={
								this.trackExperienceRatingsClicked
							}
							onShowMoreClick={this.showRatingReviewOverlay}
						/>
					</BannerContainer>
				</Conditional>

				<Conditional if={!!cashbackAmount}>
					<CashbackSwipesheet
						cashback={cashbackAmount!}
						trackCashbackDrawerOpened={
							this.trackCashbackDrawerOpened
						}
					/>
				</Conditional>

				<div id={EXPERIENCE_PAGE_CONTENT_START_ID} />

				<ProductWrapper>
					<ProductOverview
						// @ts-expect-error TS(2769): No overload matches this call.
						product={product}
						cookies={cookies}
						poiInfo={poiInfo}
						lang={isSwitchedToOriginalLang ? 'en' : lang}
					/>
					<Conditional if={this.state.isContentTranslating}>
						<ProductPageContentSkeleton />
					</Conditional>
					<Conditional if={!this.state.isContentTranslating}>
						<Conditional if={shortSummary}>
							<HtmlSection
								// @ts-expect-error TS(2322): Type '{ id: string; htmlContent: any; disableTrans... Remove this comment to see the full error message
								id='short-summary-section'
								htmlContent={shortSummary}
								disableTranslate={disableTranslate}
							/>
						</Conditional>

						<Conditional
							if={checkIfMultiVariantComboProduct(product)}
						>
							<VariantListHeading
								// @ts-expect-error TS(2769): No overload matches this call.
								ref={this.variantSection}
								className='variant-selection-heading'
								id={strings.PP_HEADING_VARIANT_SECTION}
							>
								<Text
									textStyle='heading.regular'
									color='core.grey.800'
								>
									{strings.SELECT_YOUR_OPTION}
								</Text>
							</VariantListHeading>
							<ComboVariantCardList
								variants={variants}
								selectVariant={selectedVariantId => {
									this.trackVariantSelection({
										id,
										variantId: selectedVariantId,
									});
									setBookingVariantId(
										{
											id,
											variantId: selectedVariantId,
										},
										false,
									);
								}}
								// @ts-expect-error TS(2322): Type '{ variants: any; selectVariant: (selectedVar... Remove this comment to see the full error message
								selectedVariantId={variantId}
								onReady={this.handleAutoScrollToSection}
							/>
						</Conditional>

						<Conditional
							if={vendorSanitaryInfo && vendorSanitaryImages}
						>
							<Alert
								info={vendorSanitaryInfo}
								images={vendorSanitaryImages}
							/>
						</Conditional>
						<Conditional if={showMachineTranslatedCalloutBanner}>
							<CalloutBanner
								type={
									CalloutBannerTypes.isMachineTranslatedContent
								}
								isSwitchedToOriginalLang={
									isSwitchedToOriginalLang
								}
								currentLangDisplayName={langDisplayName}
								onPrimaryCtaClick={
									this
										.handleMachineTranslatedCalloutPrimaryCTAClick
								}
							/>
						</Conditional>
						<Conditional if={shouldShowPinnedReviews}>
							<>
								<Box height='24px' />
								<div id={strings.PP_PINNED_REVIEWS_SECTION}>
									<PinnedReviewsSection
										reviews={pinnedReviews || []}
										isMobile={true}
										strings={pinnedReviewsLabels}
										shouldFocusProductCardOnCTAClick={true}
										lang={getSupportedLanguage(lang)}
										onCTAClick={() => {}}
										trackingContext={getPinnedReviewsTrackingContext(
											{ product },
										)}
										rating={averageRating}
										ratingsCount={reviewsCount}
										{...(exposeLoadMore && {
											onSeeMoreClick: () => {
												this.showRatingReviewOverlay();
											},
										})}
										reviewCardTrackingContext={getPinnedReviewsCardTrackingContext()}
									/>
								</div>
							</>
						</Conditional>
						<Conditional if={highlights}>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-highlights-section'
								heading={strings.PP_HEADING_HIGHLIGHTS}
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_HIGHLIGHTS
								}
								htmlContent={highlights}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
								isAccordionPanelOpen
							/>
						</Conditional>

						<Conditional if={inclusions}>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-inclusions-section'
								containerClass='inclusions'
								heading={strings.PP_HEADING_INCLUSIONS}
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_INCLUSIONS
								}
								htmlContent={inclusions}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
								isAccordionPanelOpen
							/>
						</Conditional>

						<Conditional if={exclusions}>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-exclusions-section'
								containerClass='exclusions'
								heading={strings.PP_HEADING_EXCLUSIONS}
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_EXCLUSIONS
								}
								htmlContent={exclusions}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
								isAccordionPanelOpen
							/>
						</Conditional>
						<Conditional if={!highlights && showSummarySection}>
							<Summary
								content={summary}
								sectionLabel={PRODUCT_PAGE.PP_HEADING_SUMMARY}
								disableTranslate={disableTranslate}
								sectionMaxHeights={150}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
								isAccordionPanelOpen
							/>
						</Conditional>

						<Conditional if={showItinerarySection}>
							<AccordionContentSection
								containerDataQAMarker='qaid-itinerary-section'
								heading={itinerarySectionHeading}
								sectionLabel={itinerarySectionHeading}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
								isAccordionPanelOpen
								overflow='visible'
							>
								<div className='itinerary-section'>
									<ItineraryV2
										isMobile={true}
										itineraryData={
											itineraryData as unknown as IItinerary[]
										}
										lang={getSupportedLanguage(lang)}
										trackEventFn={trackEvent}
										isBot={isBot}
										isHohoItinerary={isHOHOItinerary}
										isCruisesItinerary={isCruisesItinerary}
										showTitle={false}
										portalContainer={
											itineraryPortalContainer!
										}
										strings={{
											ITINERARY: strings.ITINERARY,
											PREVIOUS: strings.PREVIOUS,
											NEXT: strings.NEXT,
											SEE_ALL: strings.CMN_SEE_ALL,
										}}
										isPreviewMode={isItineraryInPreviewMode}
										itineraryPreviewId={itineraryPreviewId}
										additionalTrackingProperties={{
											city: currentCity.cityCode,
											categoryId: primaryCategoryId,
											subCategoryId: primarySubCategoryId,
											categoryName: primaryCategoryName,
											subCategoryName:
												primarySubCategoryName,
											collectionId: primaryCollectionId,
											collectionName:
												primaryCollectionName,
											country,
											currency: currency.currency,
											experienceName: product.name,
											tgid: product.id,
											pageType: isHOHOItinerary
												? 'Hop-On Hop-Off'
												: 'Day-Trips',
										}}
									/>
								</div>
							</AccordionContentSection>
						</Conditional>

						<Conditional
							if={
								cancellationPolicyContent &&
								!hideCancellationPolicy
							}
						>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-cancellation-policy-section'
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_CANCELLATION_POLICY
								}
								htmlContent={cancellationPolicyContent}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
								isAccordionPanelOpen
							/>
						</Conditional>

						<Conditional if={shouldShowRatings}>
							<div
								id='reviews-section'
								className='reviews-section'
							>
								<AccordionContentSection
									containerDataQAMarker='qaid-product-page-reviews-section'
									heading={
										strings.REVIEWS.plural +
										` (${kFormattedRatingsCount})`
									}
									sectionLabel={
										PRODUCT_PAGE.PPRS_RATINGS_AND_REVIEWS
									}
									trackSectionViews={this.trackSectionViews}
									trackSectionClick={
										this.trackSectionInteraction
									}
									onRegisterExpand={
										this.handleRegisterSectionExpand
									}
									onDeregisterExpand={
										this.handleDeregisterSectionExpand
									}
									isAccordionPanelOpen
								>
									<ReviewSection
										onShowMoreClick={
											this
												.handleShowMoreClickFromVerticalReviews
										}
										userReviews={topUserReviews}
										averageRating={averageRating}
										collapsed={true}
										compactHeader
										reviewsCount={reviewsCount}
										ratingsCount={ratingsCount}
										ratingsSplit={ratingsSplit}
										reviewCountries={reviewCountries}
										product={product}
										trackShowMoreReviewsClicks={
											this.trackShowMoreReviewsClicks
										}
										currentLanguage={this.props.lang}
										onReviewFilterChange={
											this.handleReviewFilterChange
										}
										onReviewSortChange={
											this.handleReviewSortChange
										}
										onMediaFilterChange={
											this.handleMediaFilterChange
										}
									/>
								</AccordionContentSection>
							</div>
						</Conditional>

						<Conditional if={ticketValidityContent}>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-ticket-validity-section'
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_TICKET_VALIDITY
								}
								// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
								htmlContent={ticketValidityContent}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
							/>
						</Conditional>

						<Conditional if={highlights && showSummarySection}>
							<Summary
								sectionLabel={PRODUCT_PAGE.PP_HEADING_SUMMARY}
								content={summary}
								disableTranslate={disableTranslate}
								sectionMaxHeights={150}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
							/>
						</Conditional>

						<Conditional if={showOpSchedule}>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-operating-hours-section'
								sectionLabel={PRODUCT_PAGE.PP_OPERATING_HOURS}
								heading={strings.OPERATING_HOURS}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
							>
								{poiInfo?.map(
									(poiData: any, index: number) =>
										!!poiData.operatingSchedules
											?.length && (
											<OperatingHoursTable
												data={poiData}
												key={poiData.id + index}
												lang={lang}
											/>
										),
								)}
							</AccordionContentSection>
						</Conditional>

						<Conditional if={faq}>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-faq-section'
								sectionLabel={PRODUCT_PAGE.PP_HEADING_FAQ}
								htmlContent={faq}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
							/>
						</Conditional>

						<Conditional if={ticketInfo}>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-my-tickets-section'
								heading={strings.PP_HEADING_MY_TICKETS}
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_MY_TICKETS
								}
								htmlContent={ticketInfo}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
							/>
						</Conditional>

						<Conditional if={showMeetingPointSection}>
							{this.showAddress()}
						</Conditional>

						<Conditional if={additionalInfo}>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-additional-info-section'
								heading={strings.PP_HEADING_ADD_INFO}
								sectionLabel={PRODUCT_PAGE.PP_HEADING_ADD_INFO}
								htmlContent={additionalInfo}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
							/>
						</Conditional>

						<Conditional if={adhoc}>
							<AccordionContentSection
								containerDataQAMarker='qaid-product-page-adhoc-section'
								htmlContent={adhoc}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								onRegisterExpand={
									this.handleRegisterSectionExpand
								}
								onDeregisterExpand={
									this.handleDeregisterSectionExpand
								}
							/>
						</Conditional>

						<Conditional if={similarProductIds?.length > 0}>
							<FeedSectionContainer
								// @ts-expect-error TS(2769): No overload matches this call.
								isInWebviewMode={this.isInWebviewMode()}
							>
								<FeedSectionHeader>
									<FeedSectionTitle>
										{strings.SIMILAR_EXPERIENCES}
									</FeedSectionTitle>
								</FeedSectionHeader>
								<ProductPageCardGrid
									// @ts-expect-error TS(2769): No overload matches this call.
									productIds={similarProductIds}
									showCityName={false}
									showMoreText=''
									showMoreLink=''
									shoeMoreLinkHref=''
									horizontal={true}
									parentIdenfitier={createSanitisedIdentifer(
										strings.SIMILAR_EXPERIENCES,
									)}
								/>
							</FeedSectionContainer>
						</Conditional>

						<Conditional if={showTopAttractions}>
							<FeedSectionContainer
								// @ts-expect-error TS(2769): No overload matches this call.
								isInWebviewMode={this.isInWebviewMode()}
							>
								<FeedSectionHeader>
									<FeedSectionTitle>
										{topThingsToDoHeading}
									</FeedSectionTitle>
									<Link
										href={getAllPlacesToVisitURL({
											lang,
											cityCode,
										})}
										passHref
										className='view-all-link'
										rel='noopener noreferrer'
									>
										<div className='view-all-link-container'>
											<LSpan className='view-all-link-text'>
												{strings.CMN_SEE_ALL}
											</LSpan>
											<ChevronRight />
										</div>
									</Link>
								</FeedSectionHeader>
								<TopAttractionCarousel
									lang={lang}
									cityCode={cityCode}
									currentCollectionId={primaryCollectionId}
									showPrice={false}
									parentIdentifier={createSanitisedIdentifer(
										topThingsToDoHeading,
									)}
								/>
							</FeedSectionContainer>
						</Conditional>

						<Conditional if={!this.isInWebviewMode()}>
							<Conditional
								if={categoriesAndSubCategoriesInfo?.length}
							>
								<ThingsToDoSection
									cityDisplayName={cityDisplayName}
									cityCode={cityCode}
									lang={lang}
									primaryCategory={primaryCategoryId}
									showStarredCategories
									isMobile
									mwebPagePadding='16px'
								/>
							</Conditional>
						</Conditional>
						<FeedSectionContainer
							// @ts-expect-error TS(2769): No overload matches this call.
							isInWebviewMode={this.isInWebviewMode()}
						>
							<FeedSectionHeader>
								<FeedSectionTitle>
									{strings.NEARBY_CITIES_TO_EXPLORE}
								</FeedSectionTitle>
							</FeedSectionHeader>
							<HorizontalCityCardList
								paramLang={lang}
								cityCodes={nearByCityCodes}
								citiesMap={citiesMap}
								isNearbyCities
								showViewAll
								showChevron
								gridSpace='small'
							/>
						</FeedSectionContainer>
					</Conditional>
				</ProductWrapper>

				<Conditional if={!this.isInWebviewMode()}>
					<Conditional
						if={this.props.lang === 'en' && !hideHeadoutCarousel}
					>
						<SpaceBlock space={1} />
						<HowHOWorksCarouselSlice
							isMobile
							sectionViewedEvent={
								ANALYTICS_EVENTS.PRODUCT_PAGE.SECTION_VIEWED
							}
						/>
						<SpaceBlock space={3} />
					</Conditional>

					<div
						className={
							isExternalWhitelabelHost
								? whitelabelBreadCrumbStyle
								: undefined
						}
					>
						<BreadCrumbs
							params={query}
							location={location}
							currentPage={currentPage}
							shouldShowEntities={shouldShowEntities}
							pagePadding='16px'
						/>
					</div>
					<Conditional if={!hideDownloadSection}>
						<DownloadAppSection />
					</Conditional>
					<WhyHeadoutStrip />
				</Conditional>

				<Conditional if={shouldShowBookNowCTA}>
					<BookNowCTA className={`lang-${lang}`} id='book-now-cta'>
						<div className='book-cta'>
							<ProductPriceSection
								currency={currency}
								listingPrice={
									variantListingPrice ?? listingPrice
								}
							/>

							<ContentBookButton
								showLoader={showCalendar}
								handleNextStepModalClick={
									!shouldNavigate &&
									(() => {
										this.handleNextStepModalClick(true);
										if (
											product?.flowType ===
											BOOKING_FLOW_TYPE.RESERVATION
										) {
											this.setState({
												selectionStage:
													BROADWAY_SECTION_STATES.DATE,
											});
										}
									})
								}
								setLoaderView={this.setLoaderView}
								scrollToVariantSection={
									this.scrollToVariantSection
								}
							/>
						</div>
					</BookNowCTA>
				</Conditional>
				<RenderOneOf
					positionalConditions={[
						showSeatmapSelectionDrawer,
						showBroadwaySelectionDrawer,
						showCalendar,
					]}
					noDefault
				>
					<SeatmapDateTimeSelectionDrawer
						id={id}
						isOpen={nextStepCTAClicked}
						fetchPricingOnDateChange
						handleToggle={() =>
							this.handleNextStepModalClick(false)
						}
						routeToBookingFlow
						openCalendarFirst
						highlightSelectedTimeSlot={false}
					/>
					<BroadwayDateTimeSelectionDrawer
						id={id}
						isOpen={true}
						autoSelectTimeSlots={false}
						openCalendarFirst={
							this.state.selectionStage ===
							BROADWAY_SECTION_STATES.DATE
						}
						isInExpPage
						isBroadway={true}
						routeToSelectScreen
						selectionStage={this.state.selectionStage}
						setSelectionStage={(stage: string) => {
							this.setState({
								selectionStage: stage,
							});
						}}
						handleToggle={() => {
							if (getTotalGuestCount(this.props.booking) > 0) {
								if (this.props.booking?.selectedTime) {
									this.setState({
										selectionStage:
											BROADWAY_SECTION_STATES.PAX,
									});
								} else {
									this.setState({
										selectionStage:
											BROADWAY_SECTION_STATES.DEFAULT,
									});
								}
							}
						}}
					/>
					<Calendar
						id={id}
						onClose={() => {
							this.setState({
								nextStepCTAClicked: false,
							});
						}}
						changeQueryOnSelection={false}
						trackCalendarDateSelected
						routeToSelectOnCheckAvailability
						showTimeSlots={false}
					/>
				</RenderOneOf>
				<Conditional if={overlayVisible}>
					<ContentOverlay>
						<ContentOverlayWrapper>
							<CustomHeader
								className={overlayHeaderClass}
								onSVGClick={this.onOverlayCloseClick}
								icon={<Chevron orientation='left' />}
							>
								<div>{overlayHeader}</div>
							</CustomHeader>
							<OverlayBodyContainer>
								{overlayBody}
							</OverlayBodyContainer>
							<OverlayFooterContainer>
								{overlayFooter}
							</OverlayFooterContainer>
						</ContentOverlayWrapper>
					</ContentOverlay>
				</Conditional>
				<Conditional if={!isItinerarySwipeSheetOpen}>
					<SectionNavigator
						sections={navigatorSections}
						topOffset={96}
						listingPrice={listingPrice}
						onSectionClick={(section: string) => {
							this.trackFloatingNavigatorItemClicked(section);
						}}
						onExpandSection={this.handleExpandSection}
						onMenuToggle={this.trackFloatingNavigatorClicked}
					/>
				</Conditional>
			</ProductPageWrapper>
		);
	}
}

const ProductPage = withZustandStore<
	React.ComponentProps<typeof ProductPageElements>,
	TProductMeetingPointDetailsSliceState
>(connectProductPage(ProductPageElements), {
	selector: state => ({
		productMeetingPointDetails: state.productMeetingPointDetails,
	}),
});

// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
export default withRouter(withCookies(ProductPage));
