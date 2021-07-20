import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import ProductPageBase, {
	connectProductPage,
	handleDiscountedFuturesCTA,
} from '../common/productPage';
import LazyGMap, { GMap } from 'Components/common/lazyGMap';
import ProductOverview from 'Components/mobile/productOverview';
import DangerousHTML from 'Components/common/dangerousHTML';
import HtmlSection from 'Components/common/htmlSection';
import ReviewSection from 'Components/mobile/reviewSection';
import {
	getAddressAsString,
	getExperienceLinkHref,
	getExperiencePageUrl,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	getTourRelatedExpiryDate,
	hasComboVariants,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	isMultiVariantComboProduct,
	isSafetyDetailsExists,
} from 'Utils/productUtils';
import { removeBodyScroll, smoothScroll } from 'Utils/scrollUtils';
import {
	CUSTOM_DIMENSIONS_KEYS,
	GMAPS_AMP_IFRAME_SRC_URL,
	PAGE_TYPE,
	QUERY_PARAM,
	SAFETY_BANNERS_TYPE,
} from 'Constants/constants';
import Banner from 'Models/banner';
import BannerCarousel from 'Components/mobile/bannerCarousel';
import ContentOverlay from 'Components/mobile/contentOverlay';
import CustomHeader from 'Components/mobile/customHeader';
import SimpleHeader from 'Components/mobile/simpleHeader';
import ContentBookButton from 'Components/mobile/contentBookButton';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import PageLoader from 'Components/common/pageLoader';
import ReadMoreBox from 'Components/common/readMoreBox';
import Summary from 'Components/common/summary';
import MissingAnyInfo from 'Components/common/missingAnyInfo';
import UserStories from './userStories';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import { updateUserAttributes } from 'Actions/user';
import Alert from 'Components/mobile/alert';
import Conditional from 'Components/common/conditional';
import FreeCancellationRibbon from 'Components/common/freeCancellationRibbon';
import FloatingRibbon from 'Components/common/productCardRibbon';
import FuturesBookingCard from 'Components/mobile/futuresBookingCard';
import Modal from 'Components/common/modal';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import ProductPriceSection from 'Components/mobile/productPriceSection';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import withAmp from 'HOC/withAmp';
import SafeBanner from 'Components/common/safeBanner';
import SafeFlag from 'Components/common/safeFlag';
import { getDateAfterXDays } from 'Utils/dateUtils';
import RenderOneOf from 'Components/common/renderOneOf';
import { getGCloudApiKey } from 'Utils/keyUtils';
import {
	LocationSvg,
	MapsIconSvg,
	RightArrowThinSvg,
} from 'Assets/svg/product';
import VariantCardList from 'Components/common/variantCardList';
import { getFontDetailsByLabel } from '@headout/aer';
import { getVariantFromUrl, removePageQuery } from 'Utils/urlUtils';
import TYPE_LABELS from 'Static/typography/labels';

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
		amp: PropTypes.bool,
	};

	state = {
		overlayVisible: false,
		overlayHeader: 'header stuff',
		overlayBody: 'body stuff',
		overlayFooter: null,
		overlayHeaderClass: '',
		showPushNotification: false,
		openNextStepModal: false,
	};

	componentDidMount() {
		super.componentDidMount();
		const { router, location, onOpenSafetyDetailsModal } = this.props;
		const {
			query: { safeModalActive },
		} = router;
		if (getVariantFromUrl(location) === 'UNSELECTED') {
			this.scrollToVariantSection();
			removePageQuery('variantId');
		}
		if (safeModalActive) {
			onOpenSafetyDetailsModal();
		}
		this.sendAnalyticsEvents();
	}

	componentWillUnmount() {
		removeBodyScroll(false);
	}

	onOverlayCloseClick = () => {
		removeBodyScroll(false);
		this.setState({
			overlayVisible: false,
		});
	};

	routeToBookingFlow = () => {
		const {
			product: { id },
			router: {
				query: { lang },
			},
		} = this.props;
		if (typeof window !== 'undefined') {
			const { protocol, hostname } = window.location;
			window.location = `${protocol}//${hostname}${getBookingFlowUrl({
				id,
				lang,
			})}`;
		}
	};

	handleNextStepModalClick = val => {
		this.setState({
			openNextStepModal: val,
		});
	};

	getBanners = () => {
		const { product } = this.props;
		const { imageUploads } = product;
		return imageUploads.map(
			image =>
				new Banner({
					imageUrl: image.get('url'),
					redirectUrl: '',
					imageHtml: '',
					alt: image.get('alt'),
				}),
		);
	};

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
		const header = <SimpleHeader text='Location' />;
		const address = getAddressAsString(product);
		const body = (
			<div className='map-overlay-wrapper'>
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
				<div className='map-section-wrapper'>
					<div
						className='details-content'
						onClick={this.showMapOverlay}
					>
						<div className='details-content-marker'>
							<LocationSvg />
						</div>
						<DangerousHTML
							className='details-content-address'
							html={`<p>${address}</p>`}
						/>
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
							<span>View in Google Maps</span>
						</div>
					</div>
				</div>
			</div>
		);
		this.setOverlay(header, body, null);
	};

	trackVariantSelection = ({ id, variantId }) => {
		trackEvent({
			eventName: 'Experience Variant Selected',
			'Tour Group ID': id,
			'Variant ID': variantId,
		});
	};

	showReviewsOverlay = () => {
		// TODO: This is the only reason why I have to stick with review api still being fetched in common
		// for every page (desktop, amp and mobile). This needs to be transitioned to a async fetch when overlay is opened.
		const { product, reviews } = this.props;
		// product might not exist on navigation from one product to another
		if (!product) {
			return;
		}
		const { id, reviewsDetails } = product;
		const {
			reviewsCount,
			ratingsCount,
			averageRating,
			ratingsSplit,
		} = reviewsDetails;
		const userReviews = getReviewsWithImageUrls(id, reviews);
		const header = (
			<SimpleHeader
				text={strings.formatString(
					strings.CUSTOMER_REVIEWS,
					reviewsCount,
				)}
			/>
		);
		const body = (
			<div className='review-overlay-wrapper'>
				<ReviewSection
					userReviews={userReviews}
					averageRating={averageRating}
					collapsed={false}
					reviewsCount={reviewsCount}
					ratingsCount={ratingsCount}
					ratingsSplit={ratingsSplit}
				/>
			</div>
		);
		this.setOverlay(header, body, null);
	};

	showPhotosOverlay = () => {
		const body = (
			<div className='photos-overlay-wrapper'>
				<div className='banner-container'>
					<BannerCarousel
						banners={this.getBanners()}
						className='photos-overlay-banner'
						pageType={PAGE_TYPE.EXPERIENCE}
					/>
				</div>
			</div>
		);

		const header = <SimpleHeader text='Photos' />;

		this.setOverlay(header, body, null, 'black-header');
	};

	showAddress = isDigitalExperienceProduct => {
		const { amp, product } = this.props;
		if (!product) return;
		const { startLocation } = product;
		const { longitude, latitude } = startLocation;
		const address = getAddressAsString(product);
		const disableTranslate = this.shouldDisableTranslate();

		if (!address && isDigitalExperienceProduct) return;

		if (amp) {
			return (
				<div className='details-content-wrapper map-section-wrapper'>
					<div className='sub-header'>
						<span>Where?</span>
					</div>
					{!latitude ? null : (
						<div className='map-section'>
							<amp-iframe
								width='150'
								height='100'
								sandbox='allow-scripts allow-same-origin'
								layout='responsive'
								src={`${GMAPS_AMP_IFRAME_SRC_URL}?key=${getGCloudApiKey()}&q=${latitude},${longitude}&zoom=12`}
							/>
						</div>
					)}
				</div>
			);
		}

		return (
			<div className='details-content-wrapper map-section-wrapper'>
				<div className='sub-header'>
					<LSpan>{strings.PP_HEADING_WHERE}</LSpan>
				</div>
				<div className='details-content' onClick={this.showMapOverlay}>
					<div className='details-content-marker'>
						<LocationSvg />
					</div>
					<div className='details-content-address'>
						<p
							className={`product-address ${
								disableTranslate ? 'notranslate' : ''
							}`}
						>
							{address}
						</p>
					</div>
					<div>
						<RightArrowThinSvg />
					</div>
				</div>
				{!latitude ? null : (
					<div className='map-section'>
						<LazyGMap
							lat={latitude}
							lng={longitude}
							height={'20em'}
							zoom={14}
							loadingMessage={''}
							options={{
								scrollwheel: false,
								mapTypeControl: false,
								fullscreenControlOptions: false,
								zoomControlOptions: false,
								fullscreenControl: false,
								zoomControl: false,
								disableDefaultUI: true,
							}}
						/>
					</div>
				)}
			</div>
		);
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
		const variantSectionNode = this.variantSection.current;
		// avoiding Element.scrollIntoView ATM, since easing is not supported on Safari.
		smoothScroll(variantSectionNode, 500, () => {}, null, false, 150);
	};

	render() {
		const {
			product,
			lang,
			params,
			host,
			reviews,
			topReviews,
			helmetFunctions,
			similarProductIds,
			cookies,
			onOpenDiscountedFuturesModal,
			pricing,
			amp,
			booking,
			query,
			selectVariantId,
			variantId,
		} = this.props;
		const {
			overlayVisible,
			overlayHeaderClass,
			overlayHeader,
			overlayBody,
			overlayFooter,
			openNextStepModal,
		} = this.state;
		if (!product || !reviews || !booking || !topReviews) {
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
			name: headerTitle,
			exclusions,
			additionalInfo,
			imageUploads = new List(),
			discountedFuturesListingPrice,
			currency,
			listingPrice,
			hasFreeCancellation,
			allTags,
			variants,
		} = product;
		const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
			product,
		);
		const topUserReviews = getReviewsWithImageUrls(id, topReviews);
		const {
			vendorSanitaryInfo,
			vendorSanitaryImages,
			reviewsDetails,
		} = product;
		const {
			reviewsCount,
			ratingsCount,
			averageRating,
			ratingsSplit,
		} = reviewsDetails;
		const disableTranslate = this.shouldDisableTranslate();
		const expiryDate = getTourRelatedExpiryDate({
			product,
			booking,
		});
		const nextDateForBooking = getDateAfterXDays(30);
		const experienceLink = {
			href: getExperienceLinkHref(lang),
			as: getExperiencePageUrl({
				id,
				lang,
			}),
		};

		return (
			<div
				key='content-page'
				className='product-page-wrapper product-content-wrapper'
			>
				<HelmetUtilities {...helmetFunctions} />
				{imageUploads.size > 0 ? (
					<div className='banner-container'>
						<RenderOneOf
							positionalConditions={[
								isSafetyDetailsExists(allTags),
								isDigitalExperienceProduct,
							]}
						>
							<SafeFlag shadow isProductPage isMobile />
							<FloatingRibbon string={strings.ONLINE} />
							<FreeCancellationRibbon
								hasFreeCancellation={hasFreeCancellation}
							/>
						</RenderOneOf>

						<BannerCarousel
							banners={this.getBanners()}
							className='main-page-banner'
							onClick={this.showPhotosOverlay}
							pageType={PAGE_TYPE.EXPERIENCE}
						/>
					</div>
				) : null}
				<div className='product-wrapper'>
					<ProductOverview
						params={params}
						reviewSectionRef={this.reviewSection}
						product={product}
						disableTranslate={true}
						cookies={cookies}
					/>
					<Conditional if={isSafetyDetailsExists(allTags) && !amp}>
						<div className='safe-banner-wrapper'>
							<SafeBanner
								isMobile
								type={SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE}
								heading={strings.SAFE_EXPERIENCE.HEADING}
								description={
									strings.SAFE_EXPERIENCE
										.EXPERIENCE_DESCRIPTION
								}
							/>
						</div>
					</Conditional>
					<Conditional if={discountedFuturesListingPrice}>
						<FuturesBookingCard
							booking={booking}
							product={product}
							onOpenDiscountedFuturesModal={
								onOpenDiscountedFuturesModal
							}
						/>
					</Conditional>
					<div className='futures-and-regular-booking-modal'>
						<Modal
							open={
								openNextStepModal ||
								query[QUERY_PARAM.DF_SELECTION]
							}
							containerClassName={'full-width-modal'}
							contentClassName={'full-width-height'}
						>
							<div className='discounted-futures-and-regular-container-modal'>
								<CustomHeader
									className='booking-flow-header'
									svgSymbolId='rightArrow'
									onSVGClick={() =>
										this.handleNextStepModalClick(false)
									}
									experienceLink={
										query[QUERY_PARAM.DF_SELECTION] &&
										experienceLink
									}
								>
									<BookingFlowHeader
										title={headerTitle}
										pricing={pricing}
										host={host}
										product={product}
									/>
								</CustomHeader>
								<div className='regular-booking-wrapper'>
									<div className='booking-container-box'>
										<LSpan className={'heading'}>
											{
												strings.DISCOUNTED_FUTURE
													.REGULAR_BOOKING.HEADING
											}
										</LSpan>
										<ProductPriceSection
											currency={currency}
											listingPrice={listingPrice}
										/>
										<LP className='sub-text'>
											{
												strings.DISCOUNTED_FUTURE
													.REGULAR_BOOKING.SUB_TEXT
											}
										</LP>
										<div
											className='button-container'
											onClick={this.routeToBookingFlow}
										>
											<LSpan>
												{strings.BBC_CTA_SELECT_DATE}
											</LSpan>
										</div>
									</div>
									<div className='booking-container-box'>
										<LSpan className={'heading'}>
											{
												strings.DISCOUNTED_FUTURE
													.GO_WHENEVER
											}
										</LSpan>
										<ProductPriceSection
											currency={currency}
											listingPrice={
												discountedFuturesListingPrice
											}
										/>
										<div className='description-text-container'>
											<LSpan className='description-text'>
												{strings.formatString(
													strings.DISCOUNTED_FUTURE
														.BANNER_DESCRIPTION,
													nextDateForBooking,
													expiryDate,
												)}
											</LSpan>
										</div>
										<div
											className='button-container futures'
											onClick={() =>
												handleDiscountedFuturesCTA({
													lang,
													product,
												})
											}
										>
											<LSpan>
												{
													strings.DISCOUNTED_FUTURE
														.CTA_GET_THIS
												}
											</LSpan>
										</div>
										<div
											className='learn-more'
											onClick={
												onOpenDiscountedFuturesModal
											}
										>
											<LSpan>
												{
													strings.DISCOUNTED_FUTURE
														.LEARN_MORE
												}
											</LSpan>
										</div>
									</div>
								</div>
							</div>
						</Modal>
					</div>
					<div className='product-html-wrapper'>
						<Conditional if={shortSummary}>
							<HtmlSection
								id='short-summary-section'
								htmlContent={shortSummary}
								disableTranslate={disableTranslate}
							/>
						</Conditional>
						<Conditional if={isMultiVariantComboProduct(product)}>
							<VariantListHeading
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
									selectVariantId({
										id,
										variantId: selectedVariantId,
									});
								}}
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
						<UserStories productId={id} mode='PRODUCT_PAGE' />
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
								sectionMaxHeights={150}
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
							<ReadMoreBox height={200}>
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
						{topUserReviews.size > 0 ? (
							<ReviewSection
								ref={node => {
									this.reviewSection = node;
								}}
								onShowMoreClick={this.showReviewsOverlay}
								userReviews={topUserReviews}
								averageRating={averageRating}
								collapsed={true}
								reviewsCount={reviewsCount}
								ratingsCount={ratingsCount}
								ratingsSplit={ratingsSplit}
								product={product}
							/>
						) : null}
						{ticketInfo ? (
							<ReadMoreBox height={150}>
								<HtmlSection
									heading={strings.PP_HEADING_MY_TICKETS}
									htmlContent={ticketInfo}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						) : null}
						{this.showAddress(isDigitalExperienceProduct)}
						{additionalInfo ? (
							<ReadMoreBox height={150}>
								<HtmlSection
									heading={strings.PP_HEADING_ADD_INFO}
									htmlContent={additionalInfo}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						) : null}
						{adhoc ? (
							<ReadMoreBox height={150}>
								<HtmlSection
									htmlContent={adhoc}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						) : null}
						{!amp ? <MissingAnyInfo product={product} /> : null}
						<div className='similar-product-wrapper'>
							{similarProductIds.size > 0 && lang === 'en' ? (
								<div className='similar-product-container'>
									<HtmlSection
										heading='Similar Experiences '
										htmlContent=''
										disableTranslate={disableTranslate}
									/>
									<ProductCardGrid
										productIds={similarProductIds}
										showCityName={false}
										showMoreText=''
										showMoreLink=''
										shoeMoreLinkHref=''
										className='product-content-page'
										horizontal={true}
									/>
								</div>
							) : null}
						</div>
						<WhyHeadoutStrip placement='productPage' host={host} />
					</div>
				</div>
				<Conditional if={!(isMultiVariantComboProduct(product) && amp)}>
					<div className='product-footer'>
						<ContentBookButton
							handleNextStepModalClick={() =>
								this.handleNextStepModalClick(true)
							}
							scrollToVariantSection={this.scrollToVariantSection}
						/>
					</div>
				</Conditional>

				<ContentOverlay visible={overlayVisible}>
					<div className='content-overlay-wrapper'>
						<CustomHeader
							className={overlayHeaderClass}
							onSVGClick={this.onOverlayCloseClick}
						>
							<div>{overlayHeader}</div>
						</CustomHeader>
						<div className='overlay-body-container'>
							{overlayBody}
						</div>
						<div
							className={
								overlayFooter
									? 'overlay-footer-container'
									: 'overlay-footer-container hidden'
							}
						>
							{overlayFooter}
						</div>
					</div>
				</ContentOverlay>
			</div>
		);
	}
}

const ProductPage = connectProductPage(ProductPageElements);
export default withRouter(withCookies(withAmp(ProductPage)));
