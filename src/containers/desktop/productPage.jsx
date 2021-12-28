/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { withRouter } from 'next/router';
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
import WishlistModal from 'Components/desktop/wishlistModal';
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
import SafetyBanner from 'Components/common/productPageRevamped/safetyBanner';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import Calendar from 'Components/common/calendar';

/* Utilities */
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import {
	getAddressAsString,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	hasComboVariants,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	isMultiVariantComboProduct,
	isSafetyDetailsExists,
} from 'Utils/productUtils';
import { sendAlertData } from 'Utils/subscriptionUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getAnalyticsFlowType,
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import {
	getApiString,
	getBaseUrl,
	getVariantFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';
import { smoothScroll } from 'Utils/scrollUtils';

/* Constants */
import { updateUserAttributes } from 'Actions/user';
import PRODUCT_VIDEOS from 'Constants/productVideos';
import {
	ALERT_TYPE,
	CUSTOM_DIMENSIONS_KEYS,
	PAGE_TYPE,
	QUERY_PARAM,
	SAFETY_BANNERS_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';

/* Typography */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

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

const ProductWrapper = styled.div`
	/* 89.3 + 2.4(padding) + 28.3(right-column) = 120rem */
	width: 89.3rem;
	position: relative;
	float: left;
	min-height: 85em;

	margin-right: 1.5rem;
`;

const MarginTopWrapper = styled.div`
	margin-top: 3rem;
`;

const RightColumnWrapper = styled.div`
	width: 28.2rem;
`;

const StickyWrapper = styled.div`
	position: sticky;
	top: 15rem;
`;

const SimilarProductsContainer = styled.div`
	margin: 7.2rem 0;
`;

const SimilarProductsListWrapper = styled.div`
	width: 120rem;
`;

const FeedSectionHeader = styled.div`
	font-family: ${fonts.HALYARD.DISPLAY};
	font-size: 2.4rem;
	font-weight: 500;
	letter-spacing: 0.08rem;
	color: ${colors.GREY['44']};
`;

const VariantListHeading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
	margin: 4rem 0 3.2rem;
`;

class ProductPageElements extends ProductPageBase {
	state = { isCalendarOpen: false, isGetTicketsClicked: false };

	componentDidMount() {
		super.componentDidMount();
		const {
			location,
			product,
			router,
			onOpenSafetyDetailsModal,
		} = this.props;
		if (product) {
			this.preCalculate();
		}
		const {
			query: { safeModalActive },
		} = router;
		if (getVariantFromUrl(location) === 'UNSELECTED') {
			if (isMultiVariantComboProduct(product)) {
				this.scrollToVariantSection();
			}
			removePageQuery(QUERY_PARAM.VARIANT_ID);
		}
		if (safeModalActive) {
			onOpenSafetyDetailsModal();
		}
		this.sendAnalyticsEvents();
	}

	componentDidUpdate(prevProps, prevState) {
		const { product } = this.props;
		super.componentDidUpdate(prevProps, prevState);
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
		if (imageUploads.length > 0) {
			return (
				<VideoCarousel
					className='column-width'
					width={800}
					height={500}
					images={imageUploads}
					videoId={PRODUCT_VIDEOS[id]}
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
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_COLLECTION_NAME,
			value: primaryCollectionName,
		});
		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_COLLECTION_ID,
			value: primaryCollectionId,
		});
		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.HAS_COMBO_VARIANTS,
			value: hasComboVariants(product),
		});
		trackPageView({
			pageType: PAGE_TYPE.EXPERIENCE,
		});
		trackEvent({
			eventName: 'Experience Details Viewed',
			'Tour Group ID': id,
		});
		updateUserAttributes({
			lastCityViewed: cityName,
			lastProductViewed: id,
		});
	};

	variantSection = React.createRef();

	scrollToVariantSection = () => {
		const { product, pricing } = this.props;
		const { id } = product;
		const variantSectionNode = this.variantSection.current;
		if (isMultiVariantComboProduct(product) && pricing)
			trackEvent({
				eventName: 'Select Tickets CTA Clicked',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(pricing),
			});

		// avoiding Element.scrollIntoView ATM, since easing is not supported on Safari.
		smoothScroll(variantSectionNode, 500, () => {}, null, false, 150);
	};

	handleVariantBarClick = () => {
		const { pricing, booking, lang } = this.props;
		const { id, selectedVariantId } = booking;
		trackEvent({
			eventName: 'Lets Go CTA Clicked',
			'Tour Group ID': id,
			'Variant ID': selectedVariantId,
			Position: 'Sticky Footer',
			'Flow Type': getAnalyticsFlowType(pricing),
		});
		routeToBookingFlow(
			id,
			pricing,
			booking,
			{
				lang,
				variantId: selectedVariantId,
			},
			true,
		);
	};

	getSideBarContent = () => {
		const { product, host, cookies, user } = this.props;
		const { id, listingPrice, city } = product;
		const { code } = city;
		const isInventoryAvailable = Boolean(listingPrice);

		return (
			<>
				<Conditional if={listingPrice}>
					<BookButtonCard
						cookies={cookies}
						product={product}
						host={host}
						scrollToVariantSection={() =>
							this.scrollToVariantSection()
						}
						showDateSelector={this.showDateSelector}
						dateSelectorClicked={() =>
							this.setState({ isGetTicketsClicked: false })
						}
						bookNowClicked={() =>
							this.setState({ isGetTicketsClicked: true })
						}
					/>
				</Conditional>

				<Conditional if={!isInventoryAvailable}>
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
				</Conditional>
				<HeadoutPitch />
			</>
		);
	};

	showDateSelector = () => {
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen });
	};

	getBookingCalendarHTML = () => (
		<Calendar
			shouldScrollIntoView={false}
			id={String(this.props.product?.id)}
			onClose={() => this.setState({ isCalendarOpen: false })}
			isGetTicketsClicked={this.state.isGetTicketsClicked}
			useGetTicketsClicked={true}
			changeQueryOnSelection={false}
			excludedClassesForClosingCalendar={[
				'date-selection-wrapper',
				'date-selection-button',
				'dropdown-div',
				'dropdown-svg',
			]}
		/>
	);

	getSidebarSection = product =>
		!isMultiVariantComboProduct(product) ? (
			<StickyWrapper>{this.getSideBarContent()}</StickyWrapper>
		) : (
			this.getSideBarContent()
		);

	trackVariantSelection = ({ id, variantId }) => {
		const { pricing } = this.props;
		trackEvent({
			eventName: 'Experience Variant Selected',
			'Tour Group ID': id,
			'Variant ID': variantId,
			'Flow Type': getAnalyticsFlowType(pricing),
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
			citiesMap,
			selectVariantId,
			variantId,
			safetyBannerDataFetched,
		} = this.props;
		const { isCalendarOpen } = this.state;
		if (!product || !currentCity) {
			return <PageLoader />;
		}
		const {
			id,
			summary,
			shortSummary,
			highlights,
			faq,
			cancellation,
			adhoc,
			ticketDeliveryInfo: ticketInfo,
			inclusions,
			exclusions,
			additionalInfo,
			startLocation,
			reviewsDetails,
			name,
			variants,
			topReviews,
			hasFreeCancellation,
			allTags,
			imageUploads = [],
		} = product;
		const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
			product,
		);
		const { longitude, latitude } = startLocation;
		const { reviewsCount, averageRating } = reviewsDetails;
		const disableTranslate = this.shouldDisableTranslate();
		const { vendorSanitaryInfo, vendorSanitaryImages } = product;

		const {
			collectionsFromRoot,
			city: { code: cityCode, displayName },
		} = product;

		const { lang } = query;
		const apiLang = getApiString(lang);

		const cityFeedLink = citiesMap?.[cityCode]?.urlSlugs?.[apiLang];
		const linkUrl = collection =>
			`${getBaseUrl()}${collection?.urlSlugs?.[apiLang]}`;
		let linkTexts;
		let linkUrls;
		if (collectionsFromRoot.length > 0) {
			linkTexts = [displayName].concat(
				collectionsFromRoot.map(collection => collection?.displayName),
			);
			linkUrls = [cityFeedLink].concat(
				collectionsFromRoot.map(collection => linkUrl(collection)),
			);
		} else {
			const { primaryCategory, primarySubCategory } = product;

			linkTexts = [displayName]
				.concat(primaryCategory?.displayName)
				.concat(primarySubCategory?.displayName);
			linkUrls = [cityFeedLink]
				.concat(linkUrl(primaryCategory))
				.concat(linkUrl(primarySubCategory));
		}
		return (
			<div>
				<HelmetUtilities {...helmetFunctions} />
				<Conditional if={!safetyBannerDataFetched}>
					<PageLoader shouldOverlay={!safetyBannerDataFetched} />
				</Conditional>
				<ProductPageWrapper>
					<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
					<ProductWrapperTop>
						<ProductWrapper>
							<Conditional if={imageUploads.length}>
								<RenderOneOf
									positionalConditions={[
										isSafetyDetailsExists(allTags),
										isDigitalExperienceProduct,
									]}
								>
									{/* <SafeFlag shadow isProductPage /> */}
									<FreeCancellationRibbon
										isProductPage
										hasFreeCancellation={
											hasFreeCancellation
										}
									/>
								</RenderOneOf>
							</Conditional>

							{this.getColumnWidthCarousel()}
							<ProductOverview
								product={product}
								disableTranslate={disableTranslate}
								cookies={cookies}
							/>
							<Conditional if={isSafetyDetailsExists(allTags)}>
								<MarginTopWrapper>
									<SafetyBanner
										type={
											SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
										}
									/>
								</MarginTopWrapper>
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
							{highlights ? (
								<AccordionContentSection
									heading={strings.PP_HEADING_HIGHLIGHTS}
									htmlContent={highlights}
									disableTranslate={disableTranslate}
									isOpenOverride
								/>
							) : null}
							{inclusions || exclusions ? (
								<>
									{inclusions ? (
										<AccordionContentSection
											heading={
												strings.PP_HEADING_INCLUSIONS
											}
											htmlContent={inclusions}
											disableTranslate={disableTranslate}
											isOpenOverride
										/>
									) : null}
									{exclusions ? (
										<AccordionContentSection
											heading={
												strings.PP_HEADING_EXCLUSIONS
											}
											htmlContent={exclusions}
											disableTranslate={disableTranslate}
											isOpenOverride
										/>
									) : null}
								</>
							) : null}
							{cancellation ? (
								<AccordionContentSection
									htmlContent={cancellation}
									disableTranslate={disableTranslate}
									isOpenOverride
								/>
							) : null}
							{summary ? (
								<Summary
									content={summary}
									disableTranslate={disableTranslate}
									sectionMaxHeights={350}
								/>
							) : null}

							{faq ? (
								<AccordionContentSection
									htmlContent={faq}
									disableTranslate={disableTranslate}
								/>
							) : null}

							{ticketInfo ? (
								<AccordionContentSection
									heading={strings.PP_HEADING_MY_TICKETS}
									htmlContent={ticketInfo}
									disableTranslate={disableTranslate}
								/>
							) : null}

							{topReviews.length > 0 ? (
								<div id='reviews-section'>
									<AccordionContentSection
										heading={
											strings.PPRS_RATINGS_AND_REVIEWS
										}
										isOpenOverride
									>
										<ReviewSection
											product={product}
											params={query}
											userReviews={this.userReviews}
											averageRating={averageRating}
											showCount={5}
											collapsed={true}
											totalReviews={reviewsCount}
										/>
									</AccordionContentSection>
								</div>
							) : null}

							<Conditional
								if={this.address && !isDigitalExperienceProduct}
							>
								<AccordionContentSection
									heading={strings.PP_HEADING_WHERE}
									isOpenOverride
								>
									<MapSection
										address={this.address}
										disableTranslate={disableTranslate}
										latitude={latitude}
										longitude={longitude}
									/>
								</AccordionContentSection>
							</Conditional>

							{additionalInfo ? (
								<AccordionContentSection
									heading={strings.PP_HEADING_ADD_INFO}
									htmlContent={additionalInfo}
									disableTranslate={disableTranslate}
								/>
							) : null}

							{adhoc ? (
								<AccordionContentSection
									htmlContent={adhoc}
									disableTranslate={disableTranslate}
								/>
							) : null}

							<MissingAnyInfo product={product} />
						</ProductWrapper>
						<RightColumnWrapper>
							{this.getSidebarSection(product)}
						</RightColumnWrapper>
						{isCalendarOpen ? this.getBookingCalendarHTML() : null}
					</ProductWrapperTop>
					{similarProductIds.length ? (
						<SimilarProductsContainer>
							<SimilarProductsListWrapper>
								<FeedSectionHeader>
									{strings.formatString(
										strings.PP_HEADING_SIMILAR_PROD,
										name,
									)}
								</FeedSectionHeader>

								<ProductCardList
									productIds={similarProductIds}
									showCityName={false}
									listNameInAnalytics='Similar Products'
									elementsToShow={4}
									elementsToSlide={2}
								/>
							</SimilarProductsListWrapper>
						</SimilarProductsContainer>
					) : null}
				</ProductPageWrapper>
				<WishlistModal />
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
