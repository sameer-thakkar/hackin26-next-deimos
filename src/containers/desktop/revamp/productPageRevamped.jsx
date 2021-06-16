/* Node Dependencies */
import React from 'react';
import cookie from 'nookies';
import styled from 'styled-components';
import { fromJS, List } from 'immutable';
import { withRouter } from 'next/router';

/* Components/Containers */
import ProductPageBase, { connectProductPage } from '../../common/productPage';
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
import Conditional from 'Components/common/conditional';
import FloatingRibbon from 'Components/common/productCardRibbon';
import SafeFlag from 'Components/common/safeFlag';
import FreeCancellationRibbon from 'Components/common/freeCancellationRibbon';
import RenderOneOf from 'Components/common/renderOneOf';
import BookButtonCard from 'Components/desktop/productPageRevamped/bookButtonCard';
import BreadCrumb from 'Components/desktop/productPageRevamped/breadCrumb';
import ProductOverview from 'Components/desktop/productPageRevamped/productOverview';
import VideoCarousel from 'Components/desktop/productPageRevamped/videoCarousel';
import SafetyBanner from 'Components/common/productPageRevamped/safetyBanner';

/* Utilities */
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import {
	getAddressAsString,
	getCancellationIfFlexiCancellationProduct,
	getPrimaryCategoryId,
	getPrimaryCategoryName,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	isSafetyDetailsExists,
	showFlexiCancellationIfExists,
} from 'Utils/productUtils';
import { sendAlertData } from 'Utils/subscriptionUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getApiString } from 'Utils/urlUtils';

/* Constants */
import { updateUserAttributes } from 'Actions/user';
import PRODUCT_VIDEOS from 'Constants/productVideos';
import {
	ALERT_TYPE,
	COOKIE,
	CUSTOM_DIMENSIONS_KEYS,
	INVENTORY_ALERT,
	PAGE_TYPE,
	SAFETY_BANNERS_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Typography */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const ProductPageWrapper = styled.div`
	position: relative;
	margin: auto;
	width: 120rem;

	font-family: ${fonts.HALYARD_TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};
	.short-summary {
		padding-bottom: 2.4rem;
		border-bottom: 1px solid ${colors.GREY.E2};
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
	width: 28.3rem;
`;

const StickyWrapper = styled.div`
	position: sticky;
	top: 15rem;
`;

const SimilarProductsContainer = styled.div`
	margin: 6rem 0;
`;

const SimilarProductsListWrapper = styled.div`
	width: 120rem;
`;

const FeedSectionHeader = styled.div`
	font-family: ${fonts.HALYARD_DISPLAY};
	font-size: 2.4rem;
	font-weight: 500;
	letter-spacing: 0.08rem;
	color: ${colors.GREY['44']};
`;

class ProductPageElements extends ProductPageBase {
	componentDidMount() {
		super.componentDidMount();
		const {
			product,
			topReviews,
			router,
			onOpenSafetyDetailsModal,
			cookies: cookiesFromProps,
			isAmp,
		} = this.props;
		if (product && topReviews) {
			this.preCalculate(this.props);
		}
		const {
			query: { safeModalActive },
		} = router;
		if (safeModalActive) {
			onOpenSafetyDetailsModal();
		}
		if (!isAmp) {
			const updatedHsid =
				cookiesFromProps.get(COOKIE.SANDBOX_ID) ||
				cookie.get()[COOKIE.SANDBOX_ID];

			this.showFlexiCancellation = showFlexiCancellationIfExists(
				product,
				fromJS({
					[COOKIE.SANDBOX_ID]: updatedHsid,
				}),
			);
		}

		this.sendAnalyticsEvents();
	}

	componentDidUpdate(prevProps, prevState) {
		const {
			product,
			topReviews,
			isAmp,
			cookies: cookiesFromProps,
		} = this.props;
		super.componentDidUpdate(prevProps, prevState);
		if (product && topReviews) {
			this.preCalculate(this.props);
		}
		const updatedHsid =
			cookiesFromProps.get(COOKIE.SANDBOX_ID) ||
			cookie.get()[COOKIE.SANDBOX_ID];

		if (
			prevProps.cookies.get(COOKIE.SANDBOX_ID) !== updatedHsid &&
			!isAmp &&
			this.showFlexiCancellation === undefined
		) {
			this.showFlexiCancellation = showFlexiCancellationIfExists(
				product,
				fromJS({
					[COOKIE.SANDBOX_ID]: updatedHsid,
				}),
			);
		}
	}

	preCalculate = props => {
		this.address = getAddressAsString(props.product);
		this.userReviews = getReviewsWithImageUrls(
			props.product.get('id'),
			props.topReviews,
		);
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
		if (!product || !currentCity) {
			return;
		}
		const { id } = product;
		const { displayName: cityName } = currentCity;
		const primaryCategoryName = getPrimaryCategoryName(product);
		const primaryCategoryId = getPrimaryCategoryId(product);
		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_NAME,
			value: primaryCategoryName,
		});
		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_ID,
			value: primaryCategoryId,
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

	render() {
		const {
			product,
			topReviews,
			currentCity,
			similarProductIds,
			host,
			query,
			helmetFunctions,
			cookies,
			citiesMap,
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
			cancellation: cancellationPolicy,
			adhoc,
			ticketDeliveryInfo: ticketInfo,
			inclusions,
			exclusions,
			additionalInfo,
			startLocation,
			listingPrice,
			reviewsDetails,
			name,
			city,
			discountedFuturesListingPrice,
			hasFreeCancellation,
			allTags,
			imageUploads = new List(),
		} = product;
		const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
			product,
		);
		const { longitude, latitude } = startLocation;
		const { reviewsCount, averageRating } = reviewsDetails;
		const { code } = city;
		const isInventoryAvailable = Boolean(listingPrice);
		const isDiscountedFuturesAvailable = Boolean(
			discountedFuturesListingPrice,
		);
		const disableTranslate = this.shouldDisableTranslate();
		const { vendorSanitaryInfo, vendorSanitaryImages } = product;

		const {
			categoriesFromRoot,

			city: { code: cityCode, displayName },
		} = product;

		const { lang } = query;
		const apiLang = getApiString(lang);

		const cityFeedLink = citiesMap.getIn([cityCode, 'urlSlugs', apiLang]);

		const linkTexts = [displayName].concat(
			categoriesFromRoot
				.map(category => category.get('displayName'))
				.toJS(),
		);

		const linkUrls = [cityFeedLink].concat(
			categoriesFromRoot
				.map(category => category.getIn(['urlSlugs', apiLang]))
				.toJS(),
		);

		const cancellation =
			getCancellationIfFlexiCancellationProduct(
				this.showFlexiCancellation,
			) ?? cancellationPolicy;

		return (
			<div>
				<HelmetUtilities {...helmetFunctions} />
				<ProductPageWrapper>
					<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
					<ProductWrapperTop>
						<ProductWrapper>
							<Conditional if={imageUploads.size}>
								<RenderOneOf
									positionalConditions={[
										isSafetyDetailsExists(allTags),
										isDigitalExperienceProduct,
									]}
								>
									<SafeFlag shadow isProductPage />
									<FloatingRibbon string={strings.ONLINE} />

									{/* Flexi cancellation experiment */}
									{this.showFlexiCancellation !== undefined &&
									!this.showFlexiCancellation ? null : (
										<FreeCancellationRibbon
											isProductPage
											hasFreeCancellation={
												hasFreeCancellation
											}
										/>
									)}
								</RenderOneOf>
							</Conditional>

							{this.getColumnWidthCarousel()}
							<ProductOverview
								product={product}
								disableTranslate={disableTranslate}
								cookies={cookies}
								showFlexiCancellation={
									this.showFlexiCancellation
								}
							/>
							<Conditional if={isSafetyDetailsExists(allTags)}>
								<MarginTopWrapper>
									<SafetyBanner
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
							{/* flexi cancellation experiment here */}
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

							{topReviews.size > 0 ? (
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
											showCount={3}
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
							<StickyWrapper>
								<Conditional if={listingPrice}>
									<BookButtonCard
										cookies={cookies}
										product={product}
										host={host}
									/>
								</Conditional>

								{isInventoryAvailable ||
								isDiscountedFuturesAvailable ? (
									''
								) : (
									<SideBarAlert
										tourId={id}
										alertHeader={
											strings.INVENTORY_ALERT.ALERT_HEADER
										}
										alertContent={
											strings.INVENTORY_ALERT
												.ALERT_CONTENT
										}
										buttonText={
											strings.INVENTORY_ALERT.BUTTON_TEXT
										}
										inputPlaceholder={
											strings.INVENTORY_ALERT
												.INPUT_PLACEHOLDER
										}
										buttonColor={
											INVENTORY_ALERT.BUTTON_COLOR
										}
										sendAlertData={sendAlertData}
										alertType={
											ALERT_TYPE.INVENTORY_NOT_AVAILABLE_ALERT
										}
										currentCityCode={code}
									/>
								)}
								{/*<SupportCard currentCity={this.props.currentCity} />*/}
								<HeadoutPitch />
							</StickyWrapper>
						</RightColumnWrapper>
					</ProductWrapperTop>
					{similarProductIds.size ? (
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
									elementsToShow={3}
									elementsToSlide={2}
								/>
							</SimilarProductsListWrapper>
						</SimilarProductsContainer>
					) : null}
				</ProductPageWrapper>
				<WishlistModal />
			</div>
		);
	}
}

const ProductPage = connectProductPage(ProductPageElements);

export default withRouter(ProductPage);
