import React from 'react';
import { List } from 'immutable';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { sendAlertData } from 'Utils/subscriptionUtils';
import ProductPageBase, {
	connectProductPage,
	handleDiscountedFuturesCTA,
} from '../common/productPage';
import LazyGMap from 'Components/common/lazyGMap';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import BookButtonCard from './bookButtonCard';
import ProductOverview from 'Components/desktop/productOverview';
import HeadoutPitch from 'Components/common/headoutPitch';
import SideBarAlert from 'Components/desktop/sideBarAlert';
import HtmlSection from 'Components/common/htmlSection';
import ReviewSection from 'Components/desktop/reviewSection';
import {
	getAddressAsString,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	hasComboVariants,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	isMultiVariantComboProduct,
	isSafetyDetailsExists,
} from 'Utils/productUtils';
import ProductCardList from 'Components/common/productCardList';
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import VideoCarousel from 'Components/desktop/videoCarousel';
import PRODUCT_VIDEOS from 'Constants/productVideos';
import {
	ALERT_TYPE,
	CUSTOM_DIMENSIONS_KEYS,
	INVENTORY_ALERT,
	PAGE_TYPE,
	QUERY_PARAM,
	SAFETY_BANNERS_TYPE,
} from 'Constants/constants';
import Sticky from 'Components/common/sticky';
import { updateUserAttributes } from 'Actions/user';
import { strings } from 'Constants/strings';
import WishlistModal from 'Components/desktop/wishlistModal';
import PageLoader from 'Components/common/pageLoader';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ReadMoreBox from 'Components/common/readMoreBox';
import Summary from 'Components/common/summary';
import MissingAnyInfo from 'Components/common/missingAnyInfo';
import HelmetUtilities from 'Utils/helmetUtils';
import Alert from 'Components/desktop/alert';
import Conditional from 'Components/common/conditional';
import FloatingRibbon from 'Components/common/productCardRibbon';
import FuturesBookingCard from 'Components/desktop/futuresBookingCard';
import FuturesBookingBanner from 'Components/desktop/futuresBookingBanner';
import SafeBanner from 'Components/common/safeBanner';
import SafeFlag from 'Components/common/safeFlag';
import FreeCancellationRibbon from 'Components/common/freeCancellationRibbon';
import RenderOneOf from 'Components/common/renderOneOf';
import { MapsIconSvg } from 'Assets/svg/product';
import VariantCardList from 'Components/common/variantCardList';
import SelectedVariantBar from 'Components/desktop/selectedVariantBar';
import {
	getAnalyticsFlowType,
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import { getVariantFromUrl, removePageQuery } from 'Utils/urlUtils';
import { smoothScroll } from 'Utils/scrollUtils';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const VariantListHeading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
	margin: 4rem 0 3.2rem;
`;

class ProductPageElements extends ProductPageBase {
	componentDidMount() {
		super.componentDidMount();
		const {
			location,
			product,
			topReviews,
			router,
			onOpenSafetyDetailsModal,
		} = this.props;
		if (product && topReviews) {
			this.preCalculate(this.props);
		}
		const {
			query: { safeModalActive },
		} = router;
		if (getVariantFromUrl(location) === 'UNSELECTED') {
			this.scrollToVariantSection();
			removePageQuery(QUERY_PARAM.VARIANT_ID);
		}
		if (safeModalActive) {
			onOpenSafetyDetailsModal();
		}
		this.sendAnalyticsEvents();
	}

	componentDidUpdate(prevProps, prevState) {
		const { product, topReviews } = this.props;
		super.componentDidUpdate(prevProps, prevState);
		if (product && topReviews) {
			this.preCalculate(this.props);
		}
	}

	preCalculate = props => {
		this.address = getAddressAsString(props.product);
		this.userReviews = getReviewsWithImageUrls(
			props.product.get('id'),
			props.topReviews,
		);
	};

	getFullWidthCarousel = () => {
		const { id, imageUploads = new List() } = this.props.product;
		if (imageUploads.size > 0) {
			return (
				<VideoCarousel
					className='full-width'
					width={1080}
					height={540}
					images={imageUploads}
					videoId={PRODUCT_VIDEOS[id]}
				/>
			);
		}
		return null;
	};

	getColumnWidthCarousel = () => {
		const { id, imageUploads = new List() } = this.props.product;
		if (imageUploads.size > 0) {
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
		if (!product || !currentCity) return;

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
		if (isMultiVariantComboProduct(product))
			trackEvent({
				eventName: 'Select Tickets CTA Clicked',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(pricing),
			});
		const variantSectionNode = this.variantSection.current;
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
		const {
			product,
			host,
			cookies,
			onOpenDiscountedFuturesModal,
			booking,
		} = this.props;
		const {
			id,
			listingPrice,
			city,
			discountedFuturesListingPrice,
		} = product;
		const { code } = city;
		const isInventoryAvailable = Boolean(listingPrice);
		const isDiscountedFuturesAvailable = Boolean(
			discountedFuturesListingPrice,
		);

		return (
			<div className='product-wrapper-right'>
				<Conditional if={listingPrice}>
					<BookButtonCard
						cookies={cookies}
						product={product}
						host={host}
						scrollToVariantSection={
							isMultiVariantComboProduct(product)
								? () => this.scrollToVariantSection()
								: null
						}
					/>
				</Conditional>
				<Conditional
					if={discountedFuturesListingPrice && !listingPrice}
				>
					<FuturesBookingCard
						product={product}
						onOpenDiscountedFuturesModal={
							onOpenDiscountedFuturesModal
						}
						handleDiscountedFuturesCTA={handleDiscountedFuturesCTA}
						booking={booking}
					/>
				</Conditional>
				{isInventoryAvailable || isDiscountedFuturesAvailable ? (
					''
				) : (
					<SideBarAlert
						tourId={id}
						alertHeader={strings.INVENTORY_ALERT.ALERT_HEADER}
						alertContent={strings.INVENTORY_ALERT.ALERT_CONTENT}
						buttonText={strings.INVENTORY_ALERT.BUTTON_TEXT}
						inputPlaceholder={
							strings.INVENTORY_ALERT.INPUT_PLACEHOLDER
						}
						buttonColor={INVENTORY_ALERT.BUTTON_COLOR}
						sendAlertData={sendAlertData}
						alertType={ALERT_TYPE.INVENTORY_NOT_AVAILABLE_ALERT}
						currentCityCode={code}
					/>
				)}
				<HeadoutPitch />
			</div>
		);
	};

	getSidebarSection = product =>
		!isMultiVariantComboProduct(product) ? (
			<Sticky>{this.getSideBarContent()}</Sticky>
		) : (
			this.getSideBarContent()
		);

	trackVariantSelection = ({ id, variantId }) => {
		trackEvent({
			eventName: 'Experience Variant Selected',
			'Tour Group ID': id,
			'Variant ID': variantId,
		});
	};

	render() {
		const {
			product,
			topReviews,
			currentCity,
			similarProductIds,
			query,
			helmetFunctions,
			cookies,
			onOpenDiscountedFuturesModal,
			booking,
			citiesMap,
			selectVariantId,
			variantId,
		} = this.props;
		if (!product || !topReviews || !currentCity) {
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
			listingPrice,
			reviewsDetails,
			name,
			discountedFuturesListingPrice,
			hasFreeCancellation,
			allTags,
			imageUploads = new List(),
			variants,
		} = product;
		const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
			product,
		);
		const { longitude, latitude } = startLocation;
		const { reviewsCount, averageRating } = reviewsDetails;
		const disableTranslate = this.shouldDisableTranslate();
		const { vendorSanitaryInfo, vendorSanitaryImages } = product;

		return (
			<div>
				<HelmetUtilities {...helmetFunctions} />
				<div className='product-page-wrapper product-page-content-wrapper no-header-margin'>
					<div className='product-wrapper-top'>
						<div className='product-wrapper'>
							<Conditional if={imageUploads.size}>
								<RenderOneOf
									positionalConditions={[
										isSafetyDetailsExists(allTags),
										isDigitalExperienceProduct,
									]}
								>
									<SafeFlag shadow isProductPage />
									<FloatingRibbon string={strings.ONLINE} />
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
								params={query}
								product={product}
								disableTranslate={disableTranslate}
								cookies={cookies}
								citiesMap={citiesMap}
							/>
							<Conditional if={isSafetyDetailsExists(allTags)}>
								<div className='safe-banner-wrapper'>
									<SafeBanner
										type={
											SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE
										}
										heading={
											strings.SAFE_EXPERIENCE.HEADING
										}
										description={
											strings.SAFE_EXPERIENCE
												.EXPERIENCE_DESCRIPTION
										}
									/>
								</div>
							</Conditional>
							<Conditional
								if={
									discountedFuturesListingPrice &&
									listingPrice
								}
							>
								<div className='safe-banner-wrapper'>
									<FuturesBookingBanner
										product={product}
										onOpenDiscountedFuturesModal={
											onOpenDiscountedFuturesModal
										}
										handleDiscountedFuturesCTA={
											handleDiscountedFuturesCTA
										}
										booking={booking}
									/>
								</div>
							</Conditional>
							<Conditional if={shortSummary}>
								<HtmlSection
									id='short-summary-section'
									htmlContent={shortSummary}
									disableTranslate={disableTranslate}
								/>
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
								<ReadMoreBox height={1000}>
									<HtmlSection
										heading={strings.PP_HEADING_HIGHLIGHTS}
										htmlContent={highlights}
										disableTranslate={disableTranslate}
									/>
								</ReadMoreBox>
							) : null}
							{summary ? (
								<Summary
									content={summary}
									disableTranslate={disableTranslate}
									sectionMaxHeights={350}
								/>
							) : null}
							{inclusions || exclusions ? (
								<div className='incl-excl-wrapper'>
									{inclusions ? (
										<ReadMoreBox height={1000}>
											<div className='incl-wrapper'>
												<HtmlSection
													heading={
														strings.PP_HEADING_INCLUSIONS
													}
													htmlContent={inclusions}
													disableTranslate={
														disableTranslate
													}
												/>
											</div>
										</ReadMoreBox>
									) : null}
									{exclusions ? (
										<ReadMoreBox height={1000}>
											<div className='excl-wrapper'>
												<HtmlSection
													heading={
														strings.PP_HEADING_EXCLUSIONS
													}
													htmlContent={exclusions}
													disableTranslate={
														disableTranslate
													}
												/>
											</div>
										</ReadMoreBox>
									) : null}
								</div>
							) : null}
							{faq ? (
								<ReadMoreBox height={350}>
									<HtmlSection
										htmlContent={faq}
										disableTranslate={disableTranslate}
									/>
								</ReadMoreBox>
							) : null}
							{cancellation ? (
								<ReadMoreBox height={1000}>
									<HtmlSection
										htmlContent={cancellation}
										disableTranslate={disableTranslate}
									/>
								</ReadMoreBox>
							) : null}
							{topReviews.size > 0 ? (
								<ReviewSection
									product={product}
									params={query}
									userReviews={this.userReviews}
									averageRating={averageRating}
									showCount={3}
									collapsed={true}
									totalReviews={reviewsCount}
								/>
							) : null}
							{ticketInfo ? (
								<ReadMoreBox height={250}>
									<HtmlSection
										heading={strings.PP_HEADING_MY_TICKETS}
										htmlContent={ticketInfo}
										disableTranslate={disableTranslate}
									/>
								</ReadMoreBox>
							) : null}
							<Conditional
								if={this.address && !isDigitalExperienceProduct}
							>
								<ReadMoreBox height={3000}>
									<div className='map-section-wrapper'>
										<div className='sub-header'>
											<LSpan>
												{strings.PP_HEADING_WHERE}
											</LSpan>
										</div>
										<p
											className={`product-address ${
												disableTranslate
													? 'notranslate'
													: ''
											}`}
										>
											{this.address}
										</p>
										<Conditional if={latitude}>
											<div
												className='view-in-maps-wrapper'
												onClick={() => {
													window.open(
														`https://www.google.com/maps/place/${latitude}+${longitude}/@${latitude},${longitude},12z`,
													);
												}}
											>
												<div className='maps-icon-svg'>
													<MapsIconSvg />
												</div>
												<LSpan>
													{strings.PP_LABEL_VIEW_GMAP}
												</LSpan>
											</div>
										</Conditional>
										<Conditional if={latitude}>
											<div className='map-section'>
												<LazyGMap
													lat={latitude}
													lng={longitude}
													width='100%'
													height='30em'
													zoom={14}
													loadingMessage={
														'Loading map ...'
													}
													options={{
														scrollwheel: false,
													}}
												/>
											</div>
										</Conditional>
									</div>
								</ReadMoreBox>
							</Conditional>

							{additionalInfo ? (
								<ReadMoreBox height={200}>
									<HtmlSection
										heading={strings.PP_HEADING_ADD_INFO}
										htmlContent={additionalInfo}
										disableTranslate={disableTranslate}
									/>
								</ReadMoreBox>
							) : null}
							{adhoc ? (
								<ReadMoreBox height={200}>
									<HtmlSection
										htmlContent={adhoc}
										disableTranslate={disableTranslate}
									/>
								</ReadMoreBox>
							) : null}
							<MissingAnyInfo product={product} />
						</div>
						<div style={{ width: '310px', marginLeft: '1px' }}>
							{this.getSidebarSection(product)}
						</div>
					</div>
					{similarProductIds.size ? (
						<div className='similar-products-container'>
							<div className='similar-product-list-wrapper'>
								<FeedSectionHeader
									title={strings.formatString(
										strings.PP_HEADING_SIMILAR_PROD,
										name,
									)}
								/>
								<ProductCardList
									productIds={similarProductIds}
									showCityName={false}
									listNameInAnalytics='Similar Products'
									elementsToShow={3}
									elementsToSlide={2}
								/>
							</div>
						</div>
					) : null}
				</div>
				<WishlistModal />
				<Conditional if={variantId}>
					<SelectedVariantBar
						selectedVariantId={variantId}
						product={product}
						onClick={this.handleVariantBarClick}
					/>
				</Conditional>
			</div>
		);
	}
}

const ProductPage = connectProductPage(ProductPageElements);

export default withRouter(ProductPage);
