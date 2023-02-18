/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import ProductPageBase, {
	connectProductPage,
} from 'Containers/common/productPage';
import HeadoutPitch from 'Components/common/productPageRevamped/headoutPitch';
import SideBarAlert from 'Components/desktop/productPageRevamped/sideBarAlert';
import HtmlSection from 'Components/common/productPageRevamped/htmlSection';
import ProductCardList from 'Components/common/productPageRevamped/productCardList';
import AccordionContentSection from 'Components/common/productPageRevamped/accordionContentSection';
import Summary from 'Components/common/productPageRevamped/summary';
import ReviewSection from 'Components/desktop/productPageRevamped/reviewSection';
import MapSection from 'Components/common/productPageRevamped/mapSection';
import PageLoader from 'Components/common/pageLoader';
import MissingAnyInfo from 'Components/common/productPageRevamped/missingAnyInfo';
import Alert from 'Components/common/productPageRevamped/alert';
import BreadCrumb from 'Components/desktop/productPageRevamped/breadCrumb';
import BookButtonCard from 'Components/desktop/productPageRevamped/bookButtonCard';
import SelectedVariantBar from 'Components/desktop/selectedVariantBar';
import VariantCardList from 'Components/common/variantCardList';
import Conditional from 'Components/common/conditional';
import FreeCancellationRibbon from 'Components/common/freeCancellationRibbon';
import RenderOneOf from 'Components/common/renderOneOf';
import ProductOverview from 'Components/desktop/productPageRevamped/productOverview';
import VideoCarousel from 'Components/desktop/productPageRevamped/videoCarousel';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import ViewAllLink from 'Components/desktop/viewAllLink';
import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductRating from 'Components/desktop/productPageRevamped/productRating';
import OfferBooster from 'Components/common/offerBooster';
import BoosterPosition from 'Components/common/boosterPosition';
import WanderfestProductBanner from 'Components/common/wanderfestProductBanner';

/* Utilities */
import {
	getExperiencePageEventCommonProperties,
	sendVariableToDataLayer,
	trackEvent,
} from 'Utils/analytics';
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
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	isMultiVariantComboProduct,
	isMultiVariantProduct,
	checkIfWanderfestDropProduct,
} from 'Utils/productUtils';
import { sendAlertData } from 'Utils/subscriptionUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	isTourGroupOpenDated,
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import { getAnalyticsFlowTypeFromCalendarInv } from 'Utils/calendarUtils';
import { getVariantFromUrl, removePageQuery } from 'Utils/urlUtils';
import { getCitiesHref, getCitiesUrl } from 'Utils/cityUtils';
import { smoothScroll } from 'Utils/scrollUtils';

/* Constants */
import { updateUserAttributes } from 'Actions/user';
import PRODUCT_VIDEOS from 'Constants/productVideos';
import {
	ALERT_TYPE,
	ANALYTICS_FLOW_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

/* Typography */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const TopAttractionCarousel = dynamic(() =>
	import('Components/desktop/topAttractionCarousel'),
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

const ProductTitleRatingsWrapper = styled.div`
	margin-bottom: 3.2rem;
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
`;

const VariantListHeading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
	margin: 4rem 0 3.2rem;
`;

const ProductNameWrapper = styled.div`
	display: flex;
	align-items: center;
`;

const ProductName = styled.h1`
	display: flex;
	align-items: center;
	width: 90%;
	font-family: ${fonts.HALYARD.DISPLAY};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	font-size: 3rem;
	letter-spacing: 0.4px;
	color: ${colors.GREY['44']};
`;

const ProductImageWrapper = styled.div`
	position: relative;
`;

class ProductPageElements extends ProductPageBase {
	state = { isCalendarOpen: false };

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
		this.sendAnalyticsEvents();
	}

	componentDidUpdate(prevProps, prevState) {
		super.componentDidUpdate(prevProps, prevState);
		const { product, inventoryData } = this.props;
		const { inventoryData: prevInventoryData } = prevProps;
		if (
			inventoryData &&
			inventoryData?.flowType !== prevInventoryData?.flowType
		)
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.FLOW_TYPE,
				value: getAnalyticsFlowTypeFromCalendarInv(inventoryData),
			});
		if (product) {
			this.preCalculate();
		}
	}

	preCalculate = () => {
		const { product } = this.props;
		this.address = getAddressAsString(product);
		this.userReviews = getReviewsWithImageUrls(
			product?.id,
			product?.topReviews,
		);
	};

	getColumnWidthCarousel = () => {
		const { id, imageUploads = [] } = this.props.product;
		const trackExperienceVideoViewed = () => {
			trackEvent({
				eventName: 'Experience Page Video Viewed',
				...getExperiencePageEventCommonProperties(this.props.product),
			});
		};
		const trackExperienceImageScrolled = index => {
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
					videoId={PRODUCT_VIDEOS[id]}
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

	variantSection = React.createRef();

	scrollToVariantSection = () => {
		const { product, inventoryData } = this.props;
		const { id } = product;
		const variantSectionNode = this.variantSection.current;
		if (isMultiVariantComboProduct(product) && inventoryData)
			trackEvent({
				eventName: 'Select Tickets CTA Clicked',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowTypeFromCalendarInv(inventoryData),
			});

		// avoiding Element.scrollIntoView ATM, since easing is not supported on Safari.
		smoothScroll(variantSectionNode, 500, () => {}, null, false, 150);
	};

	handleVariantBarClick = () => {
		const { inventoryData, booking, lang, product } = this.props;
		const { id, selectedVariantId, selectedDate } = booking;
		let flowType;
		const isOpenDated = isTourGroupOpenDated(product);
		if (isOpenDated) {
			flowType = isMultiVariantProduct(product)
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
			{},
			booking,
			{
				lang,
				variantId: selectedVariantId,
			},
			true,
			inventoryData,
			product,
		);
	};

	showDateSelector = () => {
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen });
	};

	getSideBarContent = () => {
		const { product, host, cookies, user, inventoryData } = this.props;
		const { id, listingPrice, city } = product;
		const { code } = city;
		let isInventoryAvailable = Boolean(listingPrice);
		const { isCalendarOpen } = this.state;
		const isWanderfestDropProduct = checkIfWanderfestDropProduct(id);
		if (isWanderfestDropProduct) {
			isInventoryAvailable =
				Boolean(listingPrice) &&
				!!inventoryData?.sortedInventoryDates?.length;
		}

		return (
			<>
				<RenderOneOf
					positionalConditions={[
						isInventoryAvailable,
						!isInventoryAvailable,
					]}
				>
					<BookButtonCard
						cookies={cookies}
						product={product}
						host={host}
						scrollToVariantSection={() =>
							this.scrollToVariantSection()
						}
						isCalendarOpen={isCalendarOpen}
						showDateSelector={this.showDateSelector}
					/>
					<SideBarAlert
						tourId={id}
						imageSvgSymbol='emailBox'
						alertHeader={
							isWanderfestDropProduct
								? strings.WANDERFEST.EXPERIENCE_PAGE
										.INVENTORY_ALERT.ALERT_HEADER
								: strings.INVENTORY_ALERT.ALERT_HEADER
						}
						alertContent={
							isWanderfestDropProduct
								? strings.WANDERFEST.EXPERIENCE_PAGE
										.INVENTORY_ALERT.ALERT_CONTENT
								: strings.INVENTORY_ALERT.ALERT_CONTENT
						}
						buttonText={
							isWanderfestDropProduct
								? strings.WANDERFEST.EXPERIENCE_PAGE
										.INVENTORY_ALERT.BUTTON_TEXT
								: strings.INVENTORY_ALERT.BUTTON_TEXT
						}
						inputPlaceholder={
							strings.INVENTORY_ALERT.INPUT_PLACEHOLDER
						}
						buttonColor={colors.PINK}
						sendAlertData={sendAlertData}
						alertType={ALERT_TYPE.INVENTORY_NOT_AVAILABLE_ALERT}
						currentCityCode={code}
						user={user}
						isWanderfestDropProduct={isWanderfestDropProduct}
					/>
				</RenderOneOf>
				<HeadoutPitch />
			</>
		);
	};

	getSidebarSection = product => {
		return !isMultiVariantComboProduct(product) ? (
			<StickyWrapper>{this.getSideBarContent()}</StickyWrapper>
		) : (
			this.getSideBarContent()
		);
	};

	trackVariantSelection = ({ id, variantId }) => {
		const { inventoryData } = this.props;
		trackEvent({
			eventName: 'Experience Variant Selected',
			'Tour Group ID': id,
			'Variant ID': variantId,
			'Flow Type': getAnalyticsFlowTypeFromCalendarInv(inventoryData),
		});
	};

	trackShowAllReviews = () => {
		trackEvent({
			eventName: 'Show All Reviews Clicked',
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackMissingInformation = missingInfo => {
		trackEvent({
			eventName: 'Missing Any Information Clicked',
			'Missing Information': missingInfo,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackSectionViews = (sectionName, expanded, index) => {
		trackEvent({
			eventName: 'Experience Page Section Viewed',
			Section: sectionName,
			Expanded: expanded,
			Ranking: index,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackNavigationBreadcrumbsClick = type => {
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
			query,
			helmetFunctions,
			cookies,
			selectVariantId,
			variantId,
			collectionIds,
			nearByCityCodes,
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
			hasFreeCancellation,
			imageUploads = [],
			cancellationPolicyV2: cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
			wanderfestOfferData,
			listingPrice,
		} = product;
		const { cityCode, displayName: cityDisplayName } = currentCity;
		const primaryCollectionId = getPrimaryCollectionId(product);
		const primaryCategoryId = getPrimaryCategoryId(product);
		const isDigitalExperienceProduct =
			isDigitalExperienceProductfromProductUtils(product);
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
		const {
			productBoosterType: boosterOfferType,
			productBannerType: bannerOfferType,
		} = wanderfestOfferData || {};

		const isInventoryAvailable = Boolean(listingPrice);
		const isWanderfestDropProduct = checkIfWanderfestDropProduct(id);
		const prefixProductName =
			isWanderfestDropProduct && !isInventoryAvailable
				? strings.WANDERFEST.EXPERIENCE_PAGE.SOLD_OUT_PRODUCT_PREFIX
				: '';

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
					/>
					<ProductWrapperTop>
						<ProductWrapper>
							<ProductTitleRatingsWrapper>
								<ProductNameWrapper>
									<ProductName data-qa-marker='product-name'>{`${prefixProductName}${name}${suffixProductName}`}</ProductName>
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
									<RenderOneOf
										positionalConditions={[
											!!boosterOfferType,
											isDigitalExperienceProduct,
										]}
									>
										<BoosterPosition isOnBanner>
											<OfferBooster
												offerType={boosterOfferType}
												enlarge
											/>
										</BoosterPosition>
										<BoosterPosition isOnBanner>
											<FreeCancellationRibbon
												isProductPage
												hasFreeCancellation={
													hasFreeCancellation
												}
											/>
										</BoosterPosition>
									</RenderOneOf>
									{this.getColumnWidthCarousel()}
								</ProductImageWrapper>
							</Conditional>
							<ProductOverview
								product={product}
								disableTranslate={disableTranslate}
								cookies={cookies}
							/>
							<Conditional if={bannerOfferType}>
								<WanderfestProductBanner
									offerType={bannerOfferType}
								/>
							</Conditional>
							<Conditional if={shortSummary}>
								<div className='short-summary'>
									<HtmlSection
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
											});
											selectVariantId({
												id,
												variantId: selectedVariantId,
											});
										}}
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
									htmlContent={highlights}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
									isAccordionPanelOpen
								/>
							</Conditional>
							<Conditional if={inclusions}>
								<AccordionContentSection
									heading={strings.PP_HEADING_INCLUSIONS}
									htmlContent={inclusions}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
									isAccordionPanelOpen
								/>
							</Conditional>
							<Conditional if={exclusions}>
								<AccordionContentSection
									heading={strings.PP_HEADING_EXCLUSIONS}
									htmlContent={exclusions}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
									isAccordionPanelOpen
								/>
							</Conditional>
							<Conditional if={!highlights && summary}>
								<Summary
									content={summary}
									disableTranslate={disableTranslate}
									sectionMaxHeights={350}
									trackSectionViews={this.trackSectionViews}
									isAccordionPanelOpen
								/>
							</Conditional>
							<Conditional if={cancellationPolicyContent}>
								<AccordionContentSection
									htmlContent={cancellationPolicyContent}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
									isAccordionPanelOpen
								/>
							</Conditional>
							<Conditional if={ticketValidityContent}>
								<AccordionContentSection
									htmlContent={ticketValidityContent}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
								/>
							</Conditional>
							<Conditional if={highlights && summary}>
								<Summary
									content={summary}
									disableTranslate={disableTranslate}
									sectionMaxHeights={350}
									trackSectionViews={this.trackSectionViews}
								/>
							</Conditional>
							<Conditional if={faq}>
								<AccordionContentSection
									htmlContent={faq}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
								/>
							</Conditional>
							<Conditional if={ticketInfo}>
								<AccordionContentSection
									heading={strings.PP_HEADING_MY_TICKETS}
									htmlContent={ticketInfo}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
								/>
							</Conditional>
							<Conditional if={topReviews.length > 0}>
								<div id='reviews-section'>
									<AccordionContentSection
										heading={
											strings.PPRS_RATINGS_AND_REVIEWS
										}
										isAccordionPanelOpen
										trackSectionViews={
											this.trackSectionViews
										}
									>
										<ReviewSection
											product={product}
											params={query}
											userReviews={this.userReviews}
											averageRating={averageRating}
											showCount={5}
											collapsed={true}
											totalReviews={reviewsCount}
											onShowAllClick={
												this.trackShowAllReviews
											}
										/>
									</AccordionContentSection>
								</div>
							</Conditional>
							<Conditional
								if={this.address && !isDigitalExperienceProduct}
							>
								<AccordionContentSection
									heading={strings.PP_HEADING_WHERE}
									isAccordionPanelOpen
									trackSectionViews={this.trackSectionViews}
								>
									<MapSection
										address={this.address}
										disableTranslate={disableTranslate}
										latitude={latitude}
										longitude={longitude}
									/>
								</AccordionContentSection>
							</Conditional>
							<Conditional if={additionalInfo}>
								<AccordionContentSection
									heading={strings.PP_HEADING_ADD_INFO}
									htmlContent={additionalInfo}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
								/>
							</Conditional>
							<Conditional if={adhoc}>
								<AccordionContentSection
									htmlContent={adhoc}
									disableTranslate={disableTranslate}
									trackSectionViews={this.trackSectionViews}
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
							<SimilarProductsListWrapper>
								<FeedSectionHeader
									headingType='h2'
									title={strings.SIMILAR_EXPERIENCES}
								/>
								<ProductCardList
									productIds={similarProductIds}
									showCityName={false}
									listNameInAnalytics='Similar Products'
									elementsToShow={4}
									elementsToSlide={2}
								/>
							</SimilarProductsListWrapper>
						</FeedSectionContainer>
					</Conditional>
					<Conditional if={collectionIds?.length}>
						<FeedSectionContainer>
							<FeedSectionHeader
								headingType='h2'
								title={strings.formatString(
									strings.TOP_ATTRACTION.CITY,
									cityDisplayName,
								)}
							/>
							<TopAttractionCarousel
								lang={lang}
								cityCode={cityCode}
								currentCollectionId={primaryCollectionId}
								showPrice={false}
							/>
						</FeedSectionContainer>
					</Conditional>
					<Conditional if={categoriesAndSubCategoriesInfo?.length}>
						<ThingsToDoSection
							cityDisplayName={cityDisplayName}
							cityCode={cityCode}
							lang={lang}
							primaryCategory={primaryCategoryId}
							isExperiencePage
						/>
					</Conditional>
					<FeedSectionContainer>
						<FeedSectionHeader
							headingType={'h2'}
							title={strings.NEARBY_CITIES_TO_EXPLORE}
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
					</FeedSectionContainer>
				</ProductPageWrapper>
				<Conditional if={variantId}>
					<SelectedVariantBar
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

const ProductPage = connectProductPage(ProductPageElements);

export default withRouter(ProductPage);
