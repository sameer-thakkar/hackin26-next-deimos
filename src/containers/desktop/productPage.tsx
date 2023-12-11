import React, { createRef, useRef } from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import styled, { css } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import HeadoutPitch from 'Containers/common/headoutPitch';
import ProductPageBase, {
	connectProductPage,
} from 'Containers/common/productPage';

import AccordionContentSection from 'Components/common/accordionContentSection';
import Alert from 'Components/common/alert';
import BreadCrumb from 'Components/common/breadCrumb';
import { CalloutBannerTypes } from 'Components/common/callout/interface';
import Conditional from 'Components/common/conditional';
import { SwiperRefActions } from 'Components/common/customSwiper/interface';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HtmlSection from 'Components/common/htmlSection';
import MapSection from 'Components/common/mapSection';
import MissingAnyInfo from 'Components/common/missingAnyInfo';
import PageLoader from 'Components/common/pageLoader';
import ProductCardList from 'Components/common/productCardList';
import ProductPageContentSkeleton from 'Components/common/productPageContentSkeleton';
import RenderOneOf from 'Components/common/renderOneOf';
import Summary from 'Components/common/summary';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import VariantCardList from 'Components/common/variantCardList';
import MultiMediaBanner from 'Components/desktop/bannerLayouts/multiMediaBanner';
import SingleMediaBanner from 'Components/desktop/bannerLayouts/singleMediaBanner';
import BookButtonCard from 'Components/desktop/bookButtonCard';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import ExperienceCategoryRating from 'Components/desktop/experienceCategoryRating';
import NavigationButtons from 'Components/desktop/navigationButtons';
import NearByCitiesCarousel from 'Components/desktop/nearByCitiesCarousel';
import type { TPoiData } from 'Components/desktop/operatingHoursTable/type';
import ContentSkeletonLoader from 'Components/desktop/product/contentSkeletonLoader';
import ProductOverview from 'Components/desktop/productOverview';
import ProductRating from 'Components/desktop/productRating';
import ReviewSection from 'Components/desktop/reviewSection';
import { SectionNavigatorItem } from 'Components/desktop/sectionNavigator/interface';
import SelectedVariantBar from 'Components/desktop/selectedVariantBar';
import SideBarAlert from 'Components/desktop/sideBarAlert';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import VideoCarousel from 'Components/desktop/videoCarousel';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import {
	getExperiencePageEventCommonProperties,
	sendVariableToDataLayer,
	trackEvent,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isTourGroupOpenDated,
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import { createSanitisedIdentifer, getAccordionIndex } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getAddressAsString,
	getBreadcrumbsForProductPage,
	getCancellationPolicyContent,
	getPrimaryCategoryId,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	getSuffixNameFromTag,
	getTicketValidityContent,
	hasComboVariants,
	hasMultipleAvailableVariants,
	isMultiVariantComboProduct,
	shouldUseSuffixWithHypen,
} from 'Utils/productUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import { smoothScroll } from 'Utils/scrollUtils';
import { sendAlertData } from 'Utils/subscriptionUtils';
import { getVariantFromUrl, removePageQuery } from 'Utils/urlUtils';

import { updateUserAttributes } from 'Actions/user';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PRODUCT_PAGE,
} from 'Constants/analytics';
import {
	ALERT_TYPE,
	ANALYTICS_FLOW_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const OperatingHoursTable = dynamic(
	() => import('Components/desktop/operatingHoursTable'),
	{ ssr: true },
);
const CalloutBanner = dynamic(
	import(
		/* webpackChunkName: 'CalloutBanner' */ 'Components/common/callout/calloutBanner'
	),
);
const SectionNavigator = dynamic(
	import(
		/* webpackChunkName: 'SectionNavigator' */ 'Components/desktop/sectionNavigator'
	),
);

const ProductPageWrapper = styled.div<{
	$isRedesignedExperiment?: boolean;
	$isMultiLayout?: boolean;
	$hasMachineTranslatedContent?: boolean;
}>`
	position: relative;
	margin: auto;
	width: 120rem;
	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};

	.short-summary {
		padding-bottom: 2.4rem;
		${({ $hasMachineTranslatedContent }) =>
			!$hasMachineTranslatedContent &&
			css`
				border-bottom: 1px solid ${colors.GREY.E2};
			`}
	}

	#reviews-section {
		scroll-margin-top: 13rem;
	}

	.variant-section {
		margin: 4rem 0;
		scroll-margin-top: 14rem;

		${({ $isRedesignedExperiment, $isMultiLayout }) =>
			!$isRedesignedExperiment &&
			!$isMultiLayout &&
			`
			.variant-card {
				width: 29rem;
			}
		`}
	}
`;

const MainContent = styled.div<{
	$isMultiLayout?: boolean;
}>`
	display: grid;
	grid-template-columns: ${({ $isMultiLayout }) =>
			$isMultiLayout ? '79.1rem' : '89.3rem'} auto;
	grid-template-rows: auto 1fr;
	${({ $isMultiLayout }) =>
		$isMultiLayout
			? `
		grid-template-areas:
			"top top"
			"details sidebar";
	`
			: `
		grid-template-areas:
			"top sidebar"
			"details sidebar";
	`}
	margin-bottom: 4rem;
`;

const TopWrapper = styled.div`
	grid-area: top;
`;

const DetailsWrapper = styled.div`
	grid-area: details;
`;

const SideBarWrapper = styled.div<{
	$isMultiLayout?: boolean;
}>`
	grid-area: sidebar;
	justify-self: flex-end;
	width: ${({ $isMultiLayout }) => ($isMultiLayout ? '38.4rem' : '28.2rem')};
`;

export const ProductTitleRatingsWrapper = styled.div<{
	$isRedesignedExperiment?: boolean;
}>`
	display: flex;
	flex-direction: column;
	margin-bottom: 2.4rem;

	${({ $isRedesignedExperiment }) =>
		$isRedesignedExperiment &&
		`
		> h1 {
			order: 1;
			margin-top: 0.8rem;
		}
	`}
`;

const StickyWrapper = styled.div`
	position: sticky;
	top: 20.8rem;

	&.offset-top {
		margin-top: -6rem;
	}
`;

const SimilarProductsListWrapper = styled.div`
	width: 120rem;
`;

const FeedSectionContainer = styled.div`
	margin: 7.2rem 0;

	.top-attracions-section-container {
		padding: 0;

		.cities-list-v2-scroll-wrapper {
			margin-bottom: 0;
		}
	}
`;

const VariantListHeading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
	margin: 4rem 0 3.2rem;
`;

export const ProductName = styled.h1<{
	$isRedesignedExperiment?: boolean;
}>`
	display: flex;
	align-items: center;
	width: 90%;
	color: ${colors.GREY['22']};
	${({ $isRedesignedExperiment }) =>
		$isRedesignedExperiment
			? getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)
			: getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)}
`;

const ProductImageWrapper = styled.div`
	position: relative;
`;

class ProductPageElements extends ProductPageBase {
	stickySectionNavigationBarTriggerRef = createRef<HTMLDivElement>();
	stickySectionNavigationObserver: IntersectionObserver | null = null;
	lastScrollY = 0;
	isScrollingDown = true;
	state = {
		isCalendarOpen: false,
		showAppOnlyPopup: false,
		isRedesignedExperiment: false,
		isAppOnlyExperimentRecorded: false,
		isButtonLoading: false,
		isSwitchedToOriginalLang: false,
		isContentTranslating: false,
		isLoadingContent: true,
		showMachineTranslatedCalloutBanner: false,
		showStickySectionNavigation: false,
		isSectionNavigatorInitialized: false,
		navigatorSections: [],
		isStickySectionNavigationObservableInitialized: false,
	};

	constructor(props: any) {
		super(props);
		this.state = {
			isCalendarOpen: false,
			showAppOnlyPopup: false,
			isRedesignedExperiment: false,
			isAppOnlyExperimentRecorded: false,
			isButtonLoading: false,
			isSwitchedToOriginalLang: false,
			isContentTranslating: false,
			isLoadingContent: !props.isBot,
			showMachineTranslatedCalloutBanner: false,
			showStickySectionNavigation: false,
			isSectionNavigatorInitialized: false,
			navigatorSections: [],
			isStickySectionNavigationObservableInitialized: false,
		};
	}

	componentDidMount() {
		const { location, product, isBot } = this.props;

		if (product) {
			this.preCalculate();
		}
		if (getVariantFromUrl(location) === 'UNSELECTED') {
			if (isMultiVariantComboProduct(product)) {
				this.scrollToVariantSection();
			}
			removePageQuery(QUERY_PARAM.VARIANT_ID);
		}

		if (!isBot) this.setExperienceRedesignVariant();

		this.setMachineTranslateCalloutBannerVisibility();

		this.setState(state => ({
			...state,
			isLoadingContent: false,
		}));

		this.stickySectionNavigationObserver = new IntersectionObserver(
			this.handleStickySectionNavigationTrigger,
			{
				root: null,
				rootMargin: '0px',
				threshold: 1,
			},
		);

		window.addEventListener('scroll', this.handleScroll);

		this.sendAnalyticsEvents();
	}

	// @ts-expect-error TS(2416): Property 'componentDidUpdate' in type 'ProductPage... Remove this comment to see the full error message
	componentDidUpdate(prevProps, prevState) {
		// @ts-expect-error TS(2554): Expected 1 arguments, but got 2.
		super.componentDidUpdate(prevProps, prevState);
		const { product, inventoryData, hsid, isBot } = this.props;
		const { inventoryData: prevInventoryData, hsid: prevHsid } = prevProps;

		if (
			inventoryData &&
			inventoryData?.flowType !== prevInventoryData?.flowType
		)
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.FLOW_TYPE,
				value: getAnalyticsFlowType(product),
			});

		if (
			hsid &&
			hsid !== prevHsid &&
			!this.state.isRedesignedExperiment &&
			!isBot
		) {
			this.setExperienceRedesignVariant();
		}

		if (product) {
			this.preCalculate();
			this.initialiseSectionNavigator();
		}
	}

	componentWillUnmount() {
		this.stickySectionNavigationObserver?.disconnect();
		window.removeEventListener('scroll', this.handleScroll);
	}

	initialiseSectionNavigator = () => {
		const {
			isSectionNavigatorInitialized,
			isStickySectionNavigationObservableInitialized,
		} = this.state;
		if (
			this.stickySectionNavigationBarTriggerRef?.current &&
			!isStickySectionNavigationObservableInitialized
		) {
			this.stickySectionNavigationObserver?.observe(
				this.stickySectionNavigationBarTriggerRef.current,
			);
			this.setState((prevState: any) => ({
				...prevState,
				isStickySectionNavigationObservableInitialized: true,
			}));
		}

		if (!isSectionNavigatorInitialized) {
			const navigatorSections = this.generateNavigationSections();
			this.setState((prevState: any) => ({
				...prevState,
				isSectionNavigatorInitialized: true,
				navigatorSections,
			}));
		}
	};

	handleStickySectionNavigationTrigger: IntersectionObserverCallback =
		entries => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					this.setState((prevState: any) => {
						return {
							...prevState,
							showStickySectionNavigation: true,
						};
					});
				} else if (!entry.isIntersecting && !this.isScrollingDown) {
					this.setState((prevState: any) => {
						return {
							...prevState,
							showStickySectionNavigation: false,
						};
					});
				}
			});
		};

	handleScroll = () => {
		this.isScrollingDown = this.lastScrollY < window.scrollY;
		this.lastScrollY = window.scrollY;
	};

	preCalculate = () => {
		const { product } = this.props;
		(this as any).address = getAddressAsString(product);
		(this as any).userReviews = getReviewsWithImageUrls(
			product?.topReviews,
		);
	};

	getColumnWidthCarousel = () => {
		const { imageUploads = [], experienceVideo = {} } = this.props.product;
		const trackExperienceVideoViewed = () => {
			trackEvent({
				eventName: 'Experience Page Video Viewed',
				...getExperiencePageEventCommonProperties(this.props.product),
			});
		};
		const trackExperienceImageScrolled = (index: any) => {
			trackEvent({
				eventName: 'Experience Page Image Scrolled',
				Ranking: Number(index),
				...getExperiencePageEventCommonProperties(this.props.product),
			});
		};

		if (imageUploads.length > 0) {
			return (
				<VideoCarousel
					className='column-width'
					width={800}
					height={500}
					images={imageUploads}
					videoUrl={experienceVideo?.url}
					trackExperienceVideoViewed={trackExperienceVideoViewed}
					trackExperienceImageScrolled={trackExperienceImageScrolled}
				/>
			);
		}
		return null;
	};

	sendAnalyticsEvents = () => {
		let { product, currentCity } = this.props;

		// product might not exist on navigation from one product to another
		if (!product || !currentCity) return;

		const { id } = product;
		const { displayName: cityName, cityCode: currentCityCode } =
			currentCity;
		const primaryCollectionName = getPrimaryCollectionName(product);
		const primaryCollectionId = getPrimaryCollectionId(product);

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
		trackEvent({
			eventName: 'Experience Page Loaded',
			...getExperiencePageEventCommonProperties(product, currentCityCode),
		});
		updateUserAttributes({
			lastCityViewed: cityName,
			lastProductViewed: id,
		});
	};

	variantSection = React.createRef<HTMLDivElement>();

	scrollToVariantSection = () => {
		const { product, inventoryData } = this.props;
		const { id } = product;
		const variantSectionNode = this.variantSection.current;
		if (isMultiVariantComboProduct(product) && inventoryData)
			trackEvent({
				eventName: 'Select Tickets CTA Clicked',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
			});

		// avoiding Element.scrollIntoView ATM, since easing is not supported on Safari.
		smoothScroll(variantSectionNode, 500, () => {}, null, false, 150);
	};

	setIsButtonLoading = (state: boolean) => {
		this.setState({ isButtonLoading: state });
	};

	handleVariantBarClick = () => {
		// @ts-expect-error TS(2339): Property 'inventoryData' does not exist on type 'R... Remove this comment to see the full error message
		const { booking, lang, product } = this.props;
		const { id, selectedVariantId, selectedDate } = booking;
		let flowType;
		const isOpenDated = isTourGroupOpenDated(product);
		if (isOpenDated) {
			flowType = hasMultipleAvailableVariants(product)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		}
		trackEvent({
			eventName: 'Check Availability Clicked',
			[ANALYTICS_PROPERTIES.SELECTED_DATE]: selectedDate,
			...getExperiencePageEventCommonProperties(product),
			...(isOpenDated && { 'Flow Type': flowType }),
		});
		routeToBookingFlow(
			id,
			booking,
			{
				lang,
				variantId: selectedVariantId,
			},
			true,
			product,
		);
	};

	showDateSelector = () => {
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen });
	};

	getSideBarContent = () => {
		// @ts-expect-error TS(2339): Property 'cookies' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { product, host, cookies, user, inventoryData, lang } =
			this.props;
		const { sortedInventoryDates } = inventoryData ?? {};
		const { id, listingPrice, city } = product;
		const { code } = city;
		let isInventoryAvailable = Boolean(listingPrice);
		if (sortedInventoryDates) {
			isInventoryAvailable =
				Boolean(listingPrice) && sortedInventoryDates?.length;
		}
		const { isCalendarOpen, isButtonLoading, isRedesignedExperiment } =
			this.state;

		return (
			<>
				<RenderOneOf
					positionalConditions={[
						isInventoryAvailable,
						!isInventoryAvailable,
					]}
				>
					<BookButtonCard
						// @ts-expect-error TS(2322): Type '{ cookies: any; product: any; host: string; ... Remove this comment to see the full error message
						cookies={cookies}
						product={product}
						lang={lang}
						host={host}
						isButtonLoading={isButtonLoading}
						setIsButtonLoading={this.setIsButtonLoading}
						inventory={inventoryData}
						scrollToVariantSection={() =>
							this.scrollToVariantSection()
						}
						isCalendarOpen={isCalendarOpen}
						showDateSelector={this.showDateSelector}
						isRedesignedExperiment={isRedesignedExperiment}
					/>
					<SideBarAlert
						tourId={id}
						imageSvgSymbol='emailBox'
						alertHeader={strings.INVENTORY_ALERT.ALERT_HEADER}
						alertContent={strings.INVENTORY_ALERT.ALERT_CONTENT}
						buttonText={strings.INVENTORY_ALERT.BUTTON_TEXT}
						inputPlaceholder={
							strings.INVENTORY_ALERT.INPUT_PLACEHOLDER
						}
						buttonColor={colors.PINK}
						sendAlertData={sendAlertData}
						alertType={ALERT_TYPE.INVENTORY_NOT_AVAILABLE_ALERT}
						currentCityCode={code}
						user={user}
						isRedesignedExperiment={isRedesignedExperiment}
					/>
				</RenderOneOf>

				<HeadoutPitch
					isRedesignedExperiment={isRedesignedExperiment}
					isSwitchedToOriginalLang={
						this.state.isSwitchedToOriginalLang
					}
				/>
			</>
		);
	};

	getSidebarSection = (product: any, isRedesignedExperiment: boolean) => {
		return isRedesignedExperiment ||
			!isMultiVariantComboProduct(product) ? (
			<StickyWrapper
				className={isRedesignedExperiment ? 'offset-top' : ''}
			>
				{this.getSideBarContent()}
			</StickyWrapper>
		) : (
			this.getSideBarContent()
		);
	};

	trackVariantSelection = ({ id, variantId, product }: any) => {
		trackEvent({
			eventName: 'Experience Variant Selected',
			'Tour Group ID': id,
			'Variant ID': variantId,
			'Flow Type': getAnalyticsFlowType(product),
		});
	};

	trackShowAllReviews = () => {
		trackEvent({
			eventName: 'Show All Reviews Clicked',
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

	trackNavigationBreadcrumbsClick = (type: any) => {
		trackEvent({
			eventName: 'Navigation Breadcrumbs Clicked',
			Type: type,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackRatingsWidgetClicks = () => {
		trackEvent({
			eventName: 'Ratings Widget Clicked',
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackImageGalleryMediaClick = (
		galleryType: 'Headout Gallery' | 'Guest Snapshots',
		isVideo: boolean,
	) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.IMAGE_GALLERY.MEDIA_CLICKED,
			[ANALYTICS_PROPERTIES.TAB_STATE]: galleryType,
			'Is Video': isVideo,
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

	render() {
		const {
			product,
			reviews,
			currentCity,
			similarProductIds,
			query,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
			// @ts-expect-error TS(2339): Property 'cookies' does not exist on type 'Readonl... Remove this comment to see the full error message
			cookies,
			setBookingVariantId,
			variantId,
			// @ts-expect-error TS(2339): Property 'collectionIds' does not exist on type 'R... Remove this comment to see the full error message
			collectionIds,
			// @ts-expect-error TS(2339): Property 'categoriesAndSubCategoriesInfo' does not... Remove this comment to see the full error message
			categoriesAndSubCategoriesInfo,
			langDisplayName,
		} = this.props;

		if (!product || !currentCity) {
			return <PageLoader />;
		}

		const {
			id,
			summary,
			shortSummary,
			highlights,
			faq,
			adhoc,
			ticketDeliveryInfo: ticketInfo,
			inclusions,
			exclusions,
			additionalInfo,
			startLocation,
			reviewsDetails,
			name,
			allTags,
			variants,
			topReviews,
			imageUploads = [],
			cancellationPolicyV2: cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
			poiInfo,
			experienceVideo,
		} = product;
		const { cityCode, displayName: cityDisplayName } = currentCity;
		const primaryCollectionId = getPrimaryCollectionId(product);
		const primaryCategoryId = getPrimaryCategoryId(product);
		const { longitude, latitude } = startLocation;
		const { reviewsCount, averageRating, ratingsCount, showRatings } =
			reviewsDetails;
		const disableTranslate = this.shouldDisableTranslate();
		const { vendorSanitaryInfo, vendorSanitaryImages } = product;
		const { lang } = query;
		const { linkTexts, linkUrls, linkTitles, linkTypes } =
			getBreadcrumbsForProductPage({
				product,
				city: currentCity,
				lang,
			});
		const cancellationPolicyContent = getCancellationPolicyContent({
			cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
		});
		const ticketValidityContent = getTicketValidityContent({
			ticketValidity,
		});
		const suffixProductName = getSuffixNameFromTag(
			allTags,
			shouldUseSuffixWithHypen(primaryCollectionId),
		);
		const showTopAttractions = collectionIds?.filter(
			(id: number) => id !== primaryCollectionId,
		).length;
		const showOpSchedule =
			poiInfo?.length &&
			poiInfo.some((poiData: any) => poiData.operatingSchedules.length);

		const {
			isButtonLoading,
			isRedesignedExperiment,
			isSwitchedToOriginalLang,
			showMachineTranslatedCalloutBanner,
			isContentTranslating,
			showStickySectionNavigation,
			isSectionNavigatorInitialized,
			navigatorSections,
		} = this.state;
		const useMultiLayout =
			(!!experienceVideo?.url && imageUploads?.length > 1) ||
			imageUploads.length >= 2;
		const stickySectionNavigatorEventConfig = {
			eventName:
				ANALYTICS_EVENTS.EXPERIENCE_PAGE
					.STICKY_SECTION_NAVIGATION_OPTION_CLICKED,
			additionalProperties: {
				...getExperiencePageEventCommonProperties(product),
			},
		};

		return (
			<div>
				<HelmetUtilities {...helmetFunctions} />
				<Conditional if={isSectionNavigatorInitialized}>
					<SectionNavigator
						sections={navigatorSections}
						topOffset={206}
						isVisible={showStickySectionNavigation}
						sectionTabEventConfig={
							stickySectionNavigatorEventConfig
						}
					/>
				</Conditional>
				<ProductPageWrapper
					$isRedesignedExperiment={isRedesignedExperiment}
					$isMultiLayout={useMultiLayout}
					$hasMachineTranslatedContent={
						showMachineTranslatedCalloutBanner
					}
				>
					<BreadCrumb
						linkTexts={linkTexts}
						linkUrls={linkUrls}
						linkTitles={linkTitles}
						linkTypes={linkTypes}
						trackNavigationBreadcrumbsClick={
							this.trackNavigationBreadcrumbsClick
						}
						isProductPage
					/>

					{this.state.isLoadingContent ? (
						<ContentSkeletonLoader />
					) : (
						<MainContent
							$isMultiLayout={
								isRedesignedExperiment && useMultiLayout
							}
						>
							<TopWrapper className='top-wrapper'>
								<ProductTitleRatingsWrapper
									$isRedesignedExperiment={
										this.state.isRedesignedExperiment
									}
								>
									<ProductName
										data-qa-marker='product-name'
										$isRedesignedExperiment={
											this.state.isRedesignedExperiment
										}
									>
										{name}
										{suffixProductName}
									</ProductName>

									<Conditional
										if={this.state.isRedesignedExperiment}
									>
										<ExperienceCategoryRating
											primarySubCategory={
												product.primarySubCategory
													?.displayName
											}
											reviewsDetails={reviewsDetails}
											trackWidgetClick={
												this.trackRatingsWidgetClicks
											}
										/>
									</Conditional>

									<Conditional
										if={
											!this.state
												.isRedesignedExperiment &&
											showRatings
										}
									>
										<ProductRating
											reviewsCount={reviewsCount}
											numRatings={ratingsCount}
											avgRating={averageRating}
											showRatings={showRatings}
											trackRatingsWidgetClicks={
												this.trackRatingsWidgetClicks
											}
										/>
									</Conditional>
								</ProductTitleRatingsWrapper>

								<RenderOneOf
									positionalConditions={[
										!isRedesignedExperiment,
										isRedesignedExperiment &&
											useMultiLayout,
										isRedesignedExperiment,
									]}
								>
									<ProductImageWrapper>
										{this.getColumnWidthCarousel()}
									</ProductImageWrapper>

									<MultiMediaBanner
										productName={name + suffixProductName}
										imageUploads={imageUploads}
										reviews={reviews}
										experienceVideo={experienceVideo}
										onGalleryMediaClick={
											this.trackImageGalleryMediaClick
										}
										onGalleryChange={
											this.trackImageGalleryTypeChange
										}
									/>

									<SingleMediaBanner
										imageUpload={
											imageUploads && imageUploads[0]
										}
										experienceVideo={experienceVideo}
									/>
								</RenderOneOf>
							</TopWrapper>

							<DetailsWrapper className='details-wrapper'>
								<ProductOverview
									product={product}
									disableTranslate={disableTranslate}
									cookies={cookies}
									isRedesignedExperiment={
										isRedesignedExperiment
									}
								/>
								<Conditional if={isContentTranslating}>
									<ProductPageContentSkeleton />
								</Conditional>
								<Conditional if={!isContentTranslating}>
									<Conditional if={shortSummary}>
										<div className='short-summary'>
											<HtmlSection
												// @ts-expect-error
												htmlContent={shortSummary}
												disableTranslate={
													disableTranslate
												}
											/>
										</div>
									</Conditional>
									<div
										ref={
											this
												.stickySectionNavigationBarTriggerRef
										}
									/>

									<Conditional
										if={isMultiVariantComboProduct(product)}
									>
										<div
											ref={this.variantSection}
											className='variant-section'
										>
											<VariantListHeading>
												{strings.SELECT_TICKET_TYPE}
											</VariantListHeading>

											<VariantCardList
												isRedesigned={
													isRedesignedExperiment
												}
												isMultiLayout={useMultiLayout}
												variants={variants}
												selectVariant={selectedVariantId => {
													this.trackVariantSelection({
														id,
														variantId:
															selectedVariantId,
														product,
													});
													setBookingVariantId(
														{
															id,
															variantId:
																selectedVariantId,
														},
														false,
													);
												}}
												// @ts-expect-error
												selectedVariantId={variantId}
											/>
										</div>
									</Conditional>

									<Conditional
										if={
											vendorSanitaryInfo &&
											vendorSanitaryImages
										}
									>
										<Alert
											info={vendorSanitaryInfo}
											images={vendorSanitaryImages}
										/>
									</Conditional>
									<Conditional
										if={showMachineTranslatedCalloutBanner}
									>
										<CalloutBanner
											type={
												CalloutBannerTypes.isMachineTranslatedContent
											}
											isSwitchedToOriginalLang={
												isSwitchedToOriginalLang
											}
											currentLangDisplayName={
												langDisplayName
											}
											onPrimaryCtaClick={
												this
													.handleMachineTranslatedCalloutPrimaryCTAClick
											}
										/>
									</Conditional>
									<Conditional if={highlights}>
										<AccordionContentSection
											heading={
												strings.PP_HEADING_HIGHLIGHTS
											}
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_HIGHLIGHTS
											}
											htmlContent={highlights}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
											isAccordionPanelOpen
										/>
									</Conditional>

									<Conditional if={inclusions}>
										<AccordionContentSection
											heading={
												strings.PP_HEADING_INCLUSIONS
											}
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_INCLUSIONS
											}
											htmlContent={inclusions}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
											isAccordionPanelOpen
										/>
									</Conditional>

									<Conditional if={exclusions}>
										<AccordionContentSection
											heading={
												strings.PP_HEADING_EXCLUSIONS
											}
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_EXCLUSIONS
											}
											htmlContent={exclusions}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
											isAccordionPanelOpen
										/>
									</Conditional>

									<Conditional if={!highlights && summary}>
										<Summary
											content={summary}
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_SUMMARY
											}
											disableTranslate={disableTranslate}
											sectionMaxHeights={350}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
											isAccordionPanelOpen
										/>
									</Conditional>

									<Conditional if={cancellationPolicyContent}>
										<AccordionContentSection
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_CANCELLATION_POLICY
											}
											htmlContent={
												cancellationPolicyContent
											}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
											isAccordionPanelOpen
										/>
									</Conditional>

									<Conditional
										if={
											showRatings &&
											topReviews &&
											topReviews.length > 0
										}
									>
										<div id='reviews-section'>
											<AccordionContentSection
												heading={
													strings.PPRS_RATINGS_AND_REVIEWS
												}
												sectionLabel={
													PRODUCT_PAGE.PPRS_RATINGS_AND_REVIEWS
												}
												isAccordionPanelOpen
												trackSectionViews={
													this.trackSectionViews
												}
												trackSectionClick={
													this.trackSectionInteraction
												}
											>
												<ReviewSection
													product={product}
													params={query}
													userReviews={getReviewsWithImageUrls(
														product?.topReviews,
													)}
													averageRating={
														averageRating
													}
													showCount={5}
													collapsed
													totalReviews={reviewsCount}
													onShowAllClick={
														this.trackShowAllReviews
													}
												/>
											</AccordionContentSection>
										</div>
									</Conditional>

									<Conditional if={ticketValidityContent}>
										<AccordionContentSection
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_TICKET_VALIDITY
											}
											// @ts-expect-error
											htmlContent={ticketValidityContent}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
										/>
									</Conditional>
									<Conditional if={highlights && summary}>
										<Summary
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_SUMMARY
											}
											content={summary}
											disableTranslate={disableTranslate}
											sectionMaxHeights={350}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
										/>
									</Conditional>
									<Conditional if={showOpSchedule}>
										<AccordionContentSection
											sectionLabel={
												PRODUCT_PAGE.PP_OPERATING_HOURS
											}
											heading={strings.OPERATING_HOURS}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
										>
											<>
												{poiInfo?.map(
													(
														poiData: TPoiData,
														index: number,
													) =>
														!!poiData
															.operatingSchedules
															.length && (
															<OperatingHoursTable
																data={poiData}
																key={
																	poiData.id +
																	index
																}
																lang={lang}
															/>
														),
												)}
											</>
										</AccordionContentSection>
									</Conditional>
									<Conditional if={faq}>
										<AccordionContentSection
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_FAQ
											}
											htmlContent={faq}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
										/>
									</Conditional>

									<Conditional if={ticketInfo}>
										<AccordionContentSection
											heading={
												strings.PP_HEADING_MY_TICKETS
											}
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_MY_TICKETS
											}
											htmlContent={ticketInfo}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
										/>
									</Conditional>
									<Conditional if={(this as any).address}>
										<AccordionContentSection
											heading={strings.PP_HEADING_WHERE}
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_WHERE
											}
											isAccordionPanelOpen
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
										>
											{/* @ts-expect-error TS(2741): Property 'onAddressClick' is missing in type '{ ad... Remove this comment to see the full error message */}
											<MapSection
												address={(this as any).address}
												disableTranslate={
													disableTranslate
												}
												latitude={latitude}
												longitude={longitude}
											/>
										</AccordionContentSection>
									</Conditional>

									<Conditional if={additionalInfo}>
										<AccordionContentSection
											heading={
												strings.PP_HEADING_ADD_INFO
											}
											sectionLabel={
												PRODUCT_PAGE.PP_HEADING_ADD_INFO
											}
											htmlContent={additionalInfo}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
										/>
									</Conditional>

									<Conditional if={adhoc}>
										<AccordionContentSection
											htmlContent={adhoc}
											disableTranslate={disableTranslate}
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
										/>
									</Conditional>
									<MissingAnyInfo
										product={product}
										onMissingInfoClick={
											this.trackMissingInformation
										}
									/>
								</Conditional>
							</DetailsWrapper>

							<SideBarWrapper
								className='sidebar-wrapper'
								$isMultiLayout={
									isRedesignedExperiment && useMultiLayout
								}
							>
								{this.getSidebarSection(
									product,
									isRedesignedExperiment,
								)}
							</SideBarWrapper>
						</MainContent>
					)}

					<Conditional if={similarProductIds?.length}>
						<FeedSectionContainer>
							<SimilarProductList
								similarProductIds={similarProductIds}
							/>
						</FeedSectionContainer>
					</Conditional>

					<Conditional if={showTopAttractions}>
						<FeedSectionContainer>
							<TopAttractionSection
								cityName={cityDisplayName}
								lang={lang}
								cityCode={cityCode}
								hasTransparentBackground
							/>
						</FeedSectionContainer>
					</Conditional>

					<Conditional if={categoriesAndSubCategoriesInfo?.length}>
						<ThingsToDoSection
							cityDisplayName={cityDisplayName}
							cityCode={cityCode}
							lang={lang}
							primaryCategory={primaryCategoryId}
							isOnExperiencePage
						/>
					</Conditional>
					<FeedSectionContainer>
						<NearByCitiesCarousel />
					</FeedSectionContainer>
				</ProductPageWrapper>

				<Conditional if={variantId}>
					<SelectedVariantBar
						isButtonLoading={isButtonLoading}
						setIsButtonLoading={this.setIsButtonLoading}
						selectedVariantId={variantId}
						product={product}
						onClick={this.handleVariantBarClick}
					/>
				</Conditional>
				<DownloadAppSection isMid={true} />
			</div>
		);
	}
}

const SimilarProductList = ({
	similarProductIds,
}: {
	similarProductIds: number[];
}) => {
	const productCarouselRef = useRef<SwiperRefActions>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	return (
		<SimilarProductsListWrapper>
			<FeedSectionHeader
				headingType='h2'
				title={strings.SIMILAR_EXPERIENCES}
			>
				<Conditional if={similarProductIds?.length > 4}>
					<NavigationButtons
						showLeftArrow={showLeftArrow}
						showRightArrow={showRightArrow}
						prevSlide={productCarouselRef.current?.prevSlide}
						nextSlide={productCarouselRef.current?.nextSlide}
					/>
				</Conditional>
			</FeedSectionHeader>
			<ProductCardList
				productIds={similarProductIds}
				showCityName={false}
				elementsToShow={4}
				elementsToSlide={2}
				productCarouselRef={productCarouselRef}
				onSlideChanged={onSlideChanged}
				parentIdentifier={createSanitisedIdentifer(
					strings.SIMILAR_EXPERIENCES,
				)}
			/>
		</SimilarProductsListWrapper>
	);
};

const ProductPage = connectProductPage(ProductPageElements);

export default withRouter(ProductPage);
