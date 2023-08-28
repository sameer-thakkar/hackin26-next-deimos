import React, { useRef } from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import HeadoutPitch from 'Containers/common/headoutPitch';
import ProductPageBase, {
	connectProductPage,
} from 'Containers/common/productPage';

import AccordionContentSection from 'Components/common/accordionContentSection';
import Alert from 'Components/common/alert';
import { PopupDrawer } from 'Components/common/appDiscountPopup';
import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import { SwiperRefActions } from 'Components/common/customSwiper/interface';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HtmlSection from 'Components/common/htmlSection';
import MapSection from 'Components/common/mapSection';
import MissingAnyInfo from 'Components/common/missingAnyInfo';
import PageLoader from 'Components/common/pageLoader';
import ProductCardList from 'Components/common/productCardList';
import RenderOneOf from 'Components/common/renderOneOf';
import Summary from 'Components/common/summary';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import VariantCardList from 'Components/common/variantCardList';
import BookButtonCard from 'Components/desktop/bookButtonCard';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import NavigationButtons from 'Components/desktop/navigationButtons';
import NearByCitiesCarousel from 'Components/desktop/nearByCitiesCarousel';
import type { TPoiData } from 'Components/desktop/operatingHoursTable/type';
import ProductOverview from 'Components/desktop/productOverview';
import ProductRating from 'Components/desktop/productRating';
import ReviewSection from 'Components/desktop/reviewSection';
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
} from 'Utils/productUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import { smoothScroll } from 'Utils/scrollUtils';
import { sendAlertData } from 'Utils/subscriptionUtils';
import { getVariantFromUrl, removePageQuery } from 'Utils/urlUtils';

import { updateUserAttributes } from 'Actions/user';

import { ANALYTICS_PROPERTIES, PRODUCT_PAGE } from 'Constants/analytics';
import {
	ALERT_TYPE,
	ANALYTICS_FLOW_TYPE,
	APP_ONLY_DISCOUNTS_DATA,
	HSID_DEFAULT_VALUE,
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

const ProductPageWrapper = styled.div`
	position: relative;
	margin: auto;
	width: 120rem;
	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};

	.short-summary {
		padding-bottom: 2.4rem;
		border-bottom: 1px solid ${colors.GREY.E2};
	}

	#reviews-section {
		scroll-margin-top: 13rem;
	}

	.variant-section {
		margin: 4rem 0;
		scroll-margin-top: 14rem;

		.variant-card {
			width: 29rem;
		}
	}
`;

const ProductWrapperTop = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 4rem;
`;

export const ProductTitleRatingsWrapper = styled.div`
	margin-bottom: 2.4rem;
`;

const ProductWrapper = styled.div`
	/* 89.3 + 2.4(padding) + 28.3(right-column) = 120rem */
	width: 89.3rem;

	float: left;
	min-height: 85em;
	margin-right: 1.5rem;
`;

const RightColumnWrapper = styled.div`
	width: 28.2rem;
`;

const StickyWrapper = styled.div`
	position: sticky;
	top: 15rem;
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

export const ProductNameWrapper = styled.div`
	display: flex;
	align-items: center;
`;

export const ProductName = styled.h1`
	display: flex;
	align-items: center;
	width: 90%;
	${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
	color: ${colors.GREY_DS.G2};
`;

const ProductImageWrapper = styled.div`
	position: relative;
`;

class ProductPageElements extends ProductPageBase {
	state = {
		isCalendarOpen: false,
		showReviewsAfterCancellation: false,
		isExperimentRecorded: false,
		showAppOnlyPopup: false,
		isAppOnlyExperimentRecorded: false,
		isButtonLoading: false,
	};

	componentDidMount() {
		super.componentDidMount();
		const { location, product } = this.props;

		if (product) {
			this.preCalculate();
		}
		if (getVariantFromUrl(location) === 'UNSELECTED') {
			if (isMultiVariantComboProduct(product)) {
				this.scrollToVariantSection();
			}
			removePageQuery(QUERY_PARAM.VARIANT_ID);
		}
		this.setReviewSectionPosition();
		this.setPopupExperimentVariant();
		this.sendAnalyticsEvents();
	}

	// @ts-expect-error TS(2416): Property 'componentDidUpdate' in type 'ProductPage... Remove this comment to see the full error message
	componentDidUpdate(prevProps, prevState) {
		// @ts-expect-error TS(2554): Expected 1 arguments, but got 2.
		super.componentDidUpdate(prevProps, prevState);
		const { product, inventoryData, hsid } = this.props;
		const { inventoryData: prevInventoryData, hsid: prevHsid } = prevProps;

		if (
			inventoryData &&
			inventoryData?.flowType !== prevInventoryData?.flowType
		)
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.FLOW_TYPE,
				value: getAnalyticsFlowType(product),
			});

		if (product) {
			this.preCalculate();
		}

		if (hsid && hsid !== prevHsid && !this.state.isExperimentRecorded)
			this.setReviewSectionPosition();

		if (
			hsid &&
			hsid !== HSID_DEFAULT_VALUE &&
			!this.state.isAppOnlyExperimentRecorded
		)
			this.setPopupExperimentVariant();
	}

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
		const { product, currentCity } = this.props;
		// product might not exist on navigation from one product to another
		if (!product || !currentCity) {
			return;
		}
		const { id } = product;
		const { displayName: cityName } = currentCity;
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
			...getExperiencePageEventCommonProperties(product),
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
		const { product, host, cookies, user, inventoryData } = this.props;
		const { sortedInventoryDates } = inventoryData ?? {};
		const { id, listingPrice, city } = product;
		const { code } = city;
		let isInventoryAvailable = Boolean(listingPrice);
		if (sortedInventoryDates) {
			isInventoryAvailable =
				Boolean(listingPrice) && sortedInventoryDates?.length;
		}
		const { isCalendarOpen, isButtonLoading } = this.state;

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
						host={host}
						isButtonLoading={isButtonLoading}
						setIsButtonLoading={this.setIsButtonLoading}
						inventory={inventoryData}
						scrollToVariantSection={() =>
							this.scrollToVariantSection()
						}
						isCalendarOpen={isCalendarOpen}
						showDateSelector={this.showDateSelector}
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
					/>
				</RenderOneOf>
				<HeadoutPitch />
			</>
		);
	};

	getSidebarSection = (product: any) => {
		return !isMultiVariantComboProduct(product) ? (
			<StickyWrapper>{this.getSideBarContent()}</StickyWrapper>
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

	render() {
		const {
			product,
			currentCity,
			similarProductIds,
			// @ts-expect-error TS(2339): Property 'query' does not exist on type 'Readonly<... Remove this comment to see the full error message
			query,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
			// @ts-expect-error TS(2339): Property 'cookies' does not exist on type 'Readonl... Remove this comment to see the full error message
			cookies,
			selectVariantId,
			variantId,
			// @ts-expect-error TS(2339): Property 'collectionIds' does not exist on type 'R... Remove this comment to see the full error message
			collectionIds,
			// @ts-expect-error TS(2339): Property 'categoriesAndSubCategoriesInfo' does not... Remove this comment to see the full error message
			categoriesAndSubCategoriesInfo,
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
		} = product;
		const { cityCode, displayName: cityDisplayName } = currentCity;
		const primaryCollectionId = getPrimaryCollectionId(product);
		const primaryCategoryId = getPrimaryCategoryId(product);
		const { longitude, latitude } = startLocation;
		const { reviewsCount, averageRating, ratingsCount } = reviewsDetails;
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
		const suffixProductName = getSuffixNameFromTag(allTags);
		const showTopAttractions = collectionIds?.filter(
			(id: number) => id !== primaryCollectionId,
		).length;
		const showOpSchedule =
			poiInfo?.length &&
			poiInfo.some((poiData: any) => poiData.operatingSchedules.length);

		const { showReviewsAfterCancellation, isButtonLoading } = this.state;

		return (
			<div>
				<HelmetUtilities {...helmetFunctions} />
				<ProductPageWrapper>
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
					<ProductWrapperTop>
						<ProductWrapper>
							<ProductTitleRatingsWrapper>
								<ProductNameWrapper>
									<ProductName data-qa-marker='product-name'>{`${name}${suffixProductName}`}</ProductName>
								</ProductNameWrapper>
								<Conditional if={ratingsCount > 0}>
									<ProductRating
										reviewsCount={reviewsCount}
										numRatings={ratingsCount}
										avgRating={averageRating}
										trackRatingsWidgetClicks={
											this.trackRatingsWidgetClicks
										}
									/>
								</Conditional>
							</ProductTitleRatingsWrapper>
							<Conditional if={imageUploads.length}>
								<ProductImageWrapper>
									{this.getColumnWidthCarousel()}
								</ProductImageWrapper>
							</Conditional>
							<ProductOverview
								product={product}
								disableTranslate={disableTranslate}
								cookies={cookies}
							/>

							<Conditional if={shortSummary}>
								<div className='short-summary'>
									<HtmlSection
										// @ts-expect-error
										htmlContent={shortSummary}
										disableTranslate={disableTranslate}
									/>
								</div>
							</Conditional>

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
										variants={variants}
										selectVariant={selectedVariantId => {
											this.trackVariantSelection({
												id,
												variantId: selectedVariantId,
												product,
											});
											selectVariantId({
												id,
												variantId: selectedVariantId,
											});
										}}
										// @ts-expect-error
										selectedVariantId={variantId}
									/>
								</div>
							</Conditional>

							<Conditional
								if={vendorSanitaryInfo && vendorSanitaryImages}
							>
								<Alert
									info={vendorSanitaryInfo}
									images={vendorSanitaryImages}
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
									trackSectionClick={
										this.trackSectionInteraction
									}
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
									trackSectionClick={
										this.trackSectionInteraction
									}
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
									trackSectionViews={this.trackSectionViews}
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
									htmlContent={cancellationPolicyContent}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
									trackSectionClick={
										this.trackSectionInteraction
									}
									isAccordionPanelOpen
								/>
							</Conditional>

							<Conditional if={showReviewsAfterCancellation}>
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
											averageRating={averageRating}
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
									trackSectionViews={this.trackSectionViews}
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
									trackSectionViews={this.trackSectionViews}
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
									trackSectionViews={this.trackSectionViews}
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
												!!poiData.operatingSchedules
													.length && (
													<OperatingHoursTable
														data={poiData}
														key={poiData.id + index}
														lang={lang}
													/>
												),
										)}
									</>
								</AccordionContentSection>
							</Conditional>
							<Conditional if={faq}>
								<AccordionContentSection
									sectionLabel={PRODUCT_PAGE.PP_HEADING_FAQ}
									htmlContent={faq}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
									trackSectionClick={
										this.trackSectionInteraction
									}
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
									trackSectionClick={
										this.trackSectionInteraction
									}
								/>
							</Conditional>

							<Conditional
								if={
									!showReviewsAfterCancellation &&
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
											averageRating={averageRating}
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
							<Conditional if={(this as any).address}>
								<AccordionContentSection
									heading={strings.PP_HEADING_WHERE}
									sectionLabel={PRODUCT_PAGE.PP_HEADING_WHERE}
									isAccordionPanelOpen
									trackSectionViews={this.trackSectionViews}
									trackSectionClick={
										this.trackSectionInteraction
									}
								>
									{/* @ts-expect-error TS(2741): Property 'onAddressClick' is missing in type '{ ad... Remove this comment to see the full error message */}
									<MapSection
										address={(this as any).address}
										disableTranslate={disableTranslate}
										latitude={latitude}
										longitude={longitude}
									/>
								</AccordionContentSection>
							</Conditional>

							<Conditional if={additionalInfo}>
								<AccordionContentSection
									heading={strings.PP_HEADING_ADD_INFO}
									sectionLabel={
										PRODUCT_PAGE.PP_HEADING_ADD_INFO
									}
									htmlContent={additionalInfo}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
									trackSectionClick={
										this.trackSectionInteraction
									}
								/>
							</Conditional>

							<Conditional if={adhoc}>
								<AccordionContentSection
									htmlContent={adhoc}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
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
						</ProductWrapper>
						<RightColumnWrapper>
							{this.getSidebarSection(product)}
						</RightColumnWrapper>
					</ProductWrapperTop>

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
						{/* @ts-expect-error TS(2322): Type '{ cityDisplayName: any; cityCode: any; lang:... Remove this comment to see the full error message */}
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
				<Conditional if={this.state.showAppOnlyPopup}>
					<PopupDrawer discountData={APP_ONLY_DISCOUNTS_DATA[id]} />
				</Conditional>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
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
