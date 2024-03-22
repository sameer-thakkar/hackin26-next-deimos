import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import ProductPageBase, {
	connectProductPage,
} from 'Containers/common/productPage';
import BreadCrumbs from 'Containers/mobile/breadCrumbs';

import AccordionContentSection from 'Components/common/accordionContentSection';
import { CalloutBannerTypes } from 'Components/common/callout/interface';
import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import { GMap } from 'Components/common/lazyGMap';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import MapSection from 'Components/common/mapSection';
import MissingAnyInfo from 'Components/common/missingAnyInfo';
import PageLoader from 'Components/common/pageLoader';
import RenderOneOf from 'Components/common/renderOneOf';
import BookNowCTALoader from 'Components/mobile/bookNowCtaLoader';
import DownloadSection from 'Components/mobile/downloadSection';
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
	sendVariableToDataLayer,
	trackEvent,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getAllPlacesToVisitURL } from 'Utils/collectionsUtils';
import {
	createSanitisedIdentifer,
	getAccordionIndex,
	truncateNumber,
} from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getAddressAsString,
	getCancellationPolicyContent,
	getCashbackAmount,
	getPrimaryCategoryId,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	getTicketValidityContent,
	hasComboVariants,
	hasMultipleAvailableVariants,
	isMultiVariantComboProduct,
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

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PRODUCT_PAGE,
} from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	EXPERIENCE_PAGE_CONTENT_START_ID,
	HSID_DEFAULT_VALUE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const Alert = dynamic(
	() => import(/* webpackChunkName: 'Alert' */ 'Components/common/alert'),
);
const HtmlSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'HtmlSection' */ 'Components/common/htmlSection'
		),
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
			/* webpackChunkName: 'ThingsToDoSection' */ 'Components/common/thingsToDoSection'
		),
);
const VariantCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'VariantCardList' */ 'Components/common/variantCardList'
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
			/* webpackChunkName: 'CustomHeader' */ 'Components/mobile/customHeader'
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

const DiscountSliver = dynamic(
	() =>
		import(
			/* webpackChunkName: 'DiscountSliver' */ 'Components/mobile/discountSliver'
		),
);

const OperatingHoursTable = dynamic(
	() => import('Components/mobile/operatingHoursTable'),
	{ ssr: true },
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

const ProductPageWrapper = styled.div<{
	$hasMachineTranslatedContent?: boolean;
}>`
	position: relative;
	width: 100%;
	margin: auto;
	margin-top: -5.6rem;
	overflow-x: hidden;
	background: white;

	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};

	#short-summary-section {
		padding-bottom: 2.4rem;
		${({ $hasMachineTranslatedContent }) =>
			!$hasMachineTranslatedContent &&
			css`
				border-bottom: 1px solid ${colors.GREY.E2};
			`}
	}

	.bread-crumb-container {
		margin: 0 0 2.4rem;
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
	height: 5.6rem;
	width: 100%;
	z-index: 1;
	top: 0;
`;

const ProductWrapper = styled.div`
	padding: 2.4rem;
	position: relative;
	background-color: white;

	.top-attractions-carousel-wrapper,
	.circular-categories-container {
		margin: 0 -2.4rem;

		.view-all-link-wrapper {
			right: 0;
			top: 0.4rem;
		}
	}

	.circular-categories-container {
		margin-top: 2.4rem;
	}

	padding-top: 1.2rem;
`;

const ContentOverlay = styled.div`
	position: fixed;
	height: 100%;
	width: 100%;
	top: 0;
	z-index: 200000;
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
	padding-top: 5em;
`;

const OverlayFooterContainer = styled.div`
	box-shadow: 0 -2.5px 12.5px 0 rgba(0, 0, 0, 0.08);
`;

const ReviewOverlayWrapper = styled.div`
	padding: 0 2.4rem 2.4rem;
	z-index: 101;
	background-color: white;
`;

const FeedSectionContainer = styled.div`
	display: ${({
		// @ts-expect-error TS(2339): Property 'isInWebviewMode' does not exist on type ... Remove this comment to see the full error message
		isInWebviewMode,
	}) => (isInWebviewMode ? 'none' : 'block')};
	margin-top: 4.8rem;
	position: relative;
`;

const FeedSectionHeader = styled.div`
	margin-bottom: 1.2rem;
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
			margin-left: 0.4em;
			width: 1.2em;
			height: 1.2em;
		}
	}
`;

const FeedSectionTitle = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
`;

const getBookMapCTALangMap = () => {
	const langMap = ['fr', 'de', 'it', 'nl', 'pt']
		.map((lang, index, arr) => {
			const isLast = index === arr.length - 1;
			return `&.lang-${lang}:not(:has(span.discount-percentage))${
				!isLast ? ',' : ''
			}`;
		})
		.join('\n');

	return `${langMap} {
		button {
			font-size: 1.4rem;
			line-height: 1.6rem;
			padding: 7px 16px 9px;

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

const BookNowCTA = styled.div<{
	$isRedesigned: boolean;
	$isDiscounted: boolean;
}>`
	position: fixed;
	left: 0;
	bottom: 0;
	width: 100%;
	z-index: 97;

	.book-cta {
		z-index: 2;
		position: relative;
		display: flex;
		padding: 1.2rem 2.4rem 1.2rem;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		row-gap: 1.2rem;
		background-color: ${colors.WHITE};
		${({ $isDiscounted }) =>
			!$isDiscounted &&
			css`
				box-shadow: 0 -0.2rem 1.2rem rgba(84, 84, 84, 0.1);
			`}

		.product-price-section,
		.btn-wrapper {
			flex-grow: 1;
			&:has(span.discount-percentage) {
				flex-basis: 100%;
			}
		}
	}

	${({ $isRedesigned }) =>
		!$isRedesigned &&
		`
		.book-cta {
			box-shadow: 0 -0.2rem 1.2rem rgba(84, 84, 84, 0.1);
		}

		.btn-wrapper {
			flex-basis: 18.2rem;
			flex-grow: 1;
		}
	`}

	${getBookMapCTALangMap()}
`;

const MapOverlayWrapper = styled.div`
	height: calc(100vh - 5em);
	width: 100%;
	position: absolute;
`;

const MapSectionWrapper = styled.div`
	position: absolute;
	bottom: 2.4rem;
	padding: 2.4rem;

	width: 100%;
`;

const MapDetailsContent = styled.div`
	width: 100%;
	height: 100%;
	padding: 2em;
	background-color: #ffffff;
	position: relative;
	z-index: 10;
	margin-bottom: 2rem;
	box-shadow: 0 2.5px 12.5px 0 rgba(0, 0, 0, 0.08);
	display: flex;
	flex-direction: column;
	border-radius: 0.4em;

	p {
		margin: 0;
	}

	.details-content-address {
		p {
			font-size: 1.4em;
			text-align: left;
		}
	}

	svg {
		width: 1.5em;
	}
`;

const DetailsContentMarker = styled.div`
	margin: 0.4em 1em 0;
	display: flex;
	align-items: flex-start;

	svg {
		margin-top: 0.6rem;
		margin-right: 0.8rem;
		width: 1.5rem;
		min-width: 1.5em;
		height: 1.5em;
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
	height: 1.4em;
	width: 1.4em;
	margin-right: 1em;

	svg {
		fill: ${colors.BEACH1};
		height: 100%;
		width: 100%;
	}
`;

const VariantListHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	margin-bottom: 2.4rem;
	margin-top: 2.8rem;
	scroll-margin-top: 8rem;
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
		navigatorSections: [],
		isStickySectionNavigationObservableInitialized: false,
		isRedesignedVariant: false,
		isLoadingRedesignedVariant: true,
	};

	componentDidMount() {
		const { location, product } = this.props;
		if (getVariantFromUrl(location) === 'UNSELECTED') {
			if (isMultiVariantComboProduct(product)) {
				this.scrollToVariantSection();
			}
			removePageQuery(QUERY_PARAM.VARIANT_ID);
		}

		this.setExperienceRedesignVariant();

		setTimeout(() => {
			this.setState(state => ({
				...state,
				isLoadingRedesignedVariant: false,
			}));
		}, 150);

		this.setMachineTranslateCalloutBannerVisibility();
		this.sendAnalyticsEvents();
	}

	componentDidUpdate(prevProps: any) {
		const { product, hsid } = this.props;
		const { product: prevProduct, hsid: prevHsid } = prevProps;
		if (product && product?.flowType !== prevProduct?.flowType)
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.FLOW_TYPE,
				value: getAnalyticsFlowType(product),
			});

		if (hsid !== prevHsid && hsid !== HSID_DEFAULT_VALUE) {
			this.setExperienceRedesignVariant();

			setTimeout(() => {
				this.setState(state => ({
					...state,
					isLoadingRedesignedVariant: false,
				}));
			}, 150);
		}

		if (product) this.initialiseSectionNavigator();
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
		removeBodyScroll(false);
		this.setState({
			overlayVisible: false,
		});
	};

	handleNextStepModalClick = (val: boolean) => {
		this.setState({
			nextStepCTAClicked: val,
		});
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

	showMapOverlay = () => {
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
				<GMap
					lat={latitude}
					lng={longitude}
					height={'100%'}
					zoom={14}
					loadingMessage={''}
					visible={true}
					options={{
						scrollwheel: false,
						mapTypeControl: false,
						fullscreenControlOptions: false,
						zoomControlOptions: false,
						fullscreenControl: false,
						zoomControl: false,
						disableDefaultUI: true,
						gestureHandling: 'greedy', // Allow single finger scroll
					}}
				/>
				<MapSectionWrapper>
					<MapDetailsContent onClick={this.showMapOverlay}>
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

	showReviewsOverlay = () => {
		// TODO: This is the only reason why I have to stick with review api still being fetched in common
		// for every page (desktop, amp and mobile). This needs to be transitioned to a async fetch when overlay is opened.
		const { product, reviews } = this.props;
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
		const userReviews = getReviewsWithImageUrls(reviews);
		const kFormattedRatingsCount = truncateNumber(ratingsCount);
		const header = (
			<SimpleHeader
				className='header-title'
				text={strings.formatString(
					strings.PPRS_RATINGS_AND_REVIEWS +
						` (${kFormattedRatingsCount})`,
				)}
			/>
		);
		const body = (
			<ReviewOverlayWrapper>
				<ReviewSection
					userReviews={userReviews}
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
				/>
			</ReviewOverlayWrapper>
		);
		this.setOverlay(header, body, null);
	};

	showAddress = () => {
		const { product } = this.props;
		if (!product) return;
		const { startLocation } = product;
		const { longitude, latitude } = startLocation;
		const address = getAddressAsString(product);
		const disableTranslate = this.shouldDisableTranslate();

		return (
			<AccordionContentSection
				heading={strings.PP_HEADING_WHERE}
				sectionLabel={PRODUCT_PAGE.PP_HEADING_WHERE}
				trackSectionViews={this.trackSectionViews}
				trackSectionClick={this.trackSectionInteraction}
				isAccordionPanelOpen
			>
				<MapSection
					disableTranslate={disableTranslate}
					latitude={latitude}
					longitude={longitude}
					address={address}
					showMap={false}
					onAddressClick={this.showMapOverlay}
					isMobile
				/>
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
			inventoryData,
			langDisplayName,
			poiInfo,
		} = this.props;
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
			isRedesignedVariant,
			isLoadingRedesignedVariant,
		} = this.state;
		if (!product || !reviews || showLoaderView) {
			return <PageLoader />;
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
		const kFormattedRatingsCount = truncateNumber(ratingsCount);
		const disableTranslate = this.shouldDisableTranslate();
		const cancellationPolicyContent = getCancellationPolicyContent({
			cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
		});
		const ticketValidityContent = getTicketValidityContent({
			ticketValidity,
		});
		const primaryCollectionId = getPrimaryCollectionId(product);
		const primaryCategoryId = getPrimaryCategoryId(product);
		const { cityCode, displayName: cityDisplayName } = currentCity;
		const showTopAttractions = collectionIds?.filter(
			(id: number) => id !== primaryCollectionId,
		).length;
		const showOpSchedule =
			poiInfo?.length &&
			poiInfo.some((poiData: any) => poiData.operatingSchedules.length);
		const cashbackAmount = getCashbackAmount(product, lang);
		const shouldShowRatings =
			!!ratingsCount && !!averageRating && showRatings;
		const shouldShowEntities = shouldShowEntitiesInBreadcrumbs({
			product,
			categoriesAndSubCategoriesInfo,
		});

		const isDiscounted =
			listingPrice &&
			listingPrice.originalPrice > listingPrice.finalPrice;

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
							trackWidgetClick={
								this.trackExperienceRatingsClicked
							}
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

						<Conditional if={isMultiVariantComboProduct(product)}>
							<VariantListHeading
								// @ts-expect-error TS(2769): No overload matches this call.
								ref={this.variantSection}
								className='variant-selection-heading'
							>
								{strings.SELECT_TICKET_TYPE}
							</VariantListHeading>
							<VariantCardList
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
						<Conditional if={highlights}>
							<AccordionContentSection
								heading={strings.PP_HEADING_HIGHLIGHTS}
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_HIGHLIGHTS
								}
								htmlContent={highlights}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								isAccordionPanelOpen
							/>
						</Conditional>

						<Conditional if={inclusions}>
							<AccordionContentSection
								heading={strings.PP_HEADING_INCLUSIONS}
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_INCLUSIONS
								}
								htmlContent={inclusions}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								isAccordionPanelOpen
							/>
						</Conditional>

						<Conditional if={exclusions}>
							<AccordionContentSection
								heading={strings.PP_HEADING_EXCLUSIONS}
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_EXCLUSIONS
								}
								htmlContent={exclusions}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								isAccordionPanelOpen
							/>
						</Conditional>
						<Conditional if={!highlights && summary}>
							<Summary
								content={summary}
								sectionLabel={PRODUCT_PAGE.PP_HEADING_SUMMARY}
								disableTranslate={disableTranslate}
								sectionMaxHeights={150}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
								isAccordionPanelOpen
							/>
						</Conditional>

						<Conditional if={cancellationPolicyContent}>
							<AccordionContentSection
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_CANCELLATION_POLICY
								}
								htmlContent={cancellationPolicyContent}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
							/>
						</Conditional>

						<Conditional
							if={
								shouldShowRatings &&
								topUserReviews &&
								topUserReviews.length > 0
							}
						>
							<div id='reviews-section'>
								<AccordionContentSection
									heading={
										strings.PPRS_RATINGS_AND_REVIEWS +
										` (${kFormattedRatingsCount})`
									}
									sectionLabel={
										PRODUCT_PAGE.PPRS_RATINGS_AND_REVIEWS
									}
									trackSectionViews={this.trackSectionViews}
									trackSectionClick={
										this.trackSectionInteraction
									}
									isAccordionPanelOpen
								>
									<ReviewSection
										onShowMoreClick={
											this.showReviewsOverlay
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
									/>
								</AccordionContentSection>
							</div>
						</Conditional>

						<Conditional if={ticketValidityContent}>
							<AccordionContentSection
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_TICKET_VALIDITY
								}
								// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
								htmlContent={ticketValidityContent}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
							/>
						</Conditional>

						<Conditional if={highlights && summary}>
							<Summary
								sectionLabel={PRODUCT_PAGE.PP_HEADING_SUMMARY}
								content={summary}
								disableTranslate={disableTranslate}
								sectionMaxHeights={150}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
							/>
						</Conditional>

						<Conditional if={showOpSchedule}>
							<AccordionContentSection
								sectionLabel={PRODUCT_PAGE.PP_OPERATING_HOURS}
								heading={strings.OPERATING_HOURS}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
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
								sectionLabel={PRODUCT_PAGE.PP_HEADING_FAQ}
								htmlContent={faq}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
							/>
						</Conditional>

						<Conditional if={ticketInfo}>
							<AccordionContentSection
								heading={strings.PP_HEADING_MY_TICKETS}
								sectionLabel={
									PRODUCT_PAGE.PP_HEADING_MY_TICKETS
								}
								htmlContent={ticketInfo}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
							/>
						</Conditional>

						{this.showAddress()}

						<Conditional if={additionalInfo}>
							<AccordionContentSection
								heading={strings.PP_HEADING_ADD_INFO}
								sectionLabel={PRODUCT_PAGE.PP_HEADING_ADD_INFO}
								htmlContent={additionalInfo}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
							/>
						</Conditional>

						<Conditional if={adhoc}>
							<AccordionContentSection
								htmlContent={adhoc}
								disableTranslate={disableTranslate}
								trackSectionViews={this.trackSectionViews}
								trackSectionClick={this.trackSectionInteraction}
							/>
						</Conditional>

						<Conditional if={!this.isInWebviewMode()}>
							<MissingAnyInfo
								product={product}
								onMissingInfoClick={
									this.trackMissingInformation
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
										{strings.formatString(
											strings.TOP_ATTRACTION.CITY,
											cityDisplayName,
										)}
									</FeedSectionTitle>
									<Link
										href={getAllPlacesToVisitURL({
											lang,
											cityCode,
										})}
										passHref
									>
										<a
											className='view-all-link'
											rel='noopener noreferrer'
										>
											<div className='view-all-link-container'>
												<LSpan className='view-all-link-text'>
													{strings.CMN_SEE_ALL}
												</LSpan>
												<ChevronRight />
											</div>
										</a>
									</Link>
								</FeedSectionHeader>
								<TopAttractionCarousel
									lang={lang}
									cityCode={cityCode}
									currentCollectionId={primaryCollectionId}
									showPrice={false}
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
									isOnExperiencePage
									isMobile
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
							/>
						</FeedSectionContainer>
					</Conditional>
				</ProductWrapper>

				<Conditional if={!this.isInWebviewMode()}>
					<BreadCrumbs
						params={query}
						location={location}
						currentPage={currentPage}
						shouldShowEntities={shouldShowEntities}
					/>
					<DownloadSection />
					<WhyHeadoutStrip />
				</Conditional>

				<Conditional
					if={
						!nextStepCTAClicked ||
						product?.flowType === BOOKING_FLOW_TYPE.SEATMAP
					}
				>
					<RenderOneOf
						positionalConditions={[
							isLoadingRedesignedVariant,
							!isLoadingRedesignedVariant,
						]}
					>
						<BookNowCTALoader />
						<BookNowCTA
							className={`lang-${lang}`}
							$isRedesigned={isRedesignedVariant}
							$isDiscounted={isDiscounted}
						>
							<Conditional
								if={
									isRedesignedVariant &&
									listingPrice?.bestDiscount
								}
							>
								<DiscountSliver
									bestDiscount={listingPrice?.bestDiscount}
								/>
							</Conditional>

							<div className='book-cta'>
								<ProductPriceSection
									currency={currency}
									listingPrice={listingPrice}
									isRedesigned={isRedesignedVariant}
								/>

								<ContentBookButton
									handleNextStepModalClick={
										product?.flowType ===
											BOOKING_FLOW_TYPE.SEATMAP &&
										(() =>
											this.handleNextStepModalClick(true))
									}
									setLoaderView={this.setLoaderView}
									scrollToVariantSection={
										this.scrollToVariantSection
									}
								/>
							</div>
						</BookNowCTA>
					</RenderOneOf>
				</Conditional>
				<Conditional
					if={
						product?.flowType === BOOKING_FLOW_TYPE.SEATMAP &&
						inventoryData &&
						nextStepCTAClicked
					}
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
				</Conditional>
				<Conditional if={overlayVisible}>
					<ContentOverlay>
						<ContentOverlayWrapper>
							<CustomHeader
								className={overlayHeaderClass}
								onSVGClick={this.onOverlayCloseClick}
								// @ts-expect-error TS(2769): No overload matches this call.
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

				<SectionNavigator
					sections={navigatorSections}
					topOffset={96}
					listingPrice={listingPrice}
					onSectionClick={(section: string) => {
						this.trackFloatingNavigatorItemClicked(section);
					}}
					onMenuToggle={this.trackFloatingNavigatorClicked}
				/>
			</ProductPageWrapper>
		);
	}
}

const ProductPage = connectProductPage(ProductPageElements);
// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
export default withRouter(withCookies(ProductPage));
