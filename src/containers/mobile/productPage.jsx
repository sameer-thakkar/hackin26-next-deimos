import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import { withCookies } from 'react-cookie';
import ProductPageBase, {
	connectProductPage,
	serverFunctions,
} from '../common/productPage';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
import LazyGMap, { GMap } from 'Components/core/common/lazyGMap';
import ProductOverview from 'Components/mobile/productOverview';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import HtmlSection from 'Components/common/htmlSection';
import ReviewSection from 'Components/mobile/reviewSection';
import ProductUtils from 'Utils/productUtils';
import { removeBodyScroll } from 'Utils/scrollUtils';
import { CUSTOM_DIMENSIONS_KEYS, PAGE_TYPES } from 'Constants/constants';
import Banner from 'Models/banner';
import BannerCarousel from 'Components/mobile/bannerCarousel';
import ContentOverlay from 'Components/mobile/contentOverlay';
import CustomHeader from 'Components/mobile/customHeader';
import SimpleHeader from 'Components/mobile/simpleHeader';
import ContentBookButton from 'Components/mobile/contentBookButton';
import EmbedSvg from 'Components/core/common/embedSVG';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import ReviewUtils from 'Utils/reviewUtils';
import PageLoader from 'Components/core/common/pageLoader';
import ProductAnalytics from 'Components/common/productAnalytics';
import ReadMoreBox from 'Components/core/common/readMoreBox';
import Summary from 'Components/common/summary';
import MissingAnyInfo from 'Components/common/missingAnyInfo';
import UserStories from './userStories';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Analytics from 'Utils/analytics';

class ProductPageElements extends React.Component {
	static propTypes = {
		product: PropTypes.object, // product might not exist on navigation from one product to another
		reviews: PropTypes.object,
		topReviews: PropTypes.object,
		currentCity: PropTypes.object.isRequired,
		similarProductIds: PropTypes.object,
		citiesMap: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
	};

	state = {
		overlayVisible: false,
		overlayHeader: 'header stuff',
		overlayBody: 'body stuff',
		overlayFooter: null,
		overlayHeaderClass: '',
		showPushNotification: false,
	};

	componentDidMount() {
		this.sendAnalyticEvents();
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

	shouldDisableTranslate = () => {
		const { language } = this.props.product;
		return language === this.props.lang.toUpperCase();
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

	componentName = 'product-content-page';

	showMapOverlay = () => {
		const { product } = this.props;
		// product might not exist on navigation from one product to another
		if (!product) {
			return;
		}
		const { startLocation } = product;

		const { longitude, latitude } = startLocation;

		const header = <SimpleHeader text='Location' />;
		const address = ProductUtils.getAddressAsString(product);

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
							<EmbedSvg
								path={this.productPageSvg}
								symbolID='location'
							/>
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
								<EmbedSvg
									path={this.productPageSvg}
									symbolID='maps-icon'
								/>
							</div>
							<span>View in Google Maps</span>
						</div>
					</div>
				</div>
			</div>
		);
		this.setOverlay(header, body, null);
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
		const userReviews = ReviewUtils.getReviewsWithImageUrls(id, reviews);
		const header = (
			<SimpleHeader text={`${reviewsCount} customer reviews`} />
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
						pageType={PAGE_TYPES.PRODUCT}
					/>
				</div>
			</div>
		);

		const header = <SimpleHeader text='Photos' />;

		this.setOverlay(header, body, null, 'black-header');
	};

	sendAnalyticEvents = () => {
		const { product } = this.props;
		// product might not exist on navigation from one product to another
		if (!product) {
			return;
		}
		const { id } = product;
		const primaryCategoryName = ProductUtils.getPrimaryCategoryName(
			product,
		);
		const primaryCategoryId = ProductUtils.getPrimaryCategoryId(product);
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_NAME,
			value: primaryCategoryName,
		});
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_ID,
			value: primaryCategoryId,
		});
		// Analytics Mobile Events # Experience Viewed
		Analytics.trackEvent({
			eventName: 'Experience Viewed',
			tourGroupID: id,
		});
	};

	productPageSvg = require('Static/svg/product.svg');

	render() {
		const { product, lang, params, host, reviews, topReviews } = this.props;
		if (!product || !reviews || !topReviews) {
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
			imageUploads = new List(),
		} = product;

		const { longitude, latitude } = startLocation;

		const address = ProductUtils.getAddressAsString(product);
		// const summaryHeader = highlights ? 'Summary' : '';
		const topUserReviews = ReviewUtils.getReviewsWithImageUrls(
			product.get('id'),
			topReviews,
		);
		const { reviewsDetails } = product;
		const {
			reviewsCount,
			ratingsCount,
			averageRating,
			ratingsSplit,
		} = reviewsDetails;
		const disableTranslate = this.shouldDisableTranslate();

		return (
			<div
				key='content-page'
				className='product-page-wrapper product-content-wrapper'
			>
				{imageUploads.size > 0 ? (
					<div className='banner-container'>
						<BannerCarousel
							banners={this.getBanners()}
							className='main-page-banner'
							onClick={this.showPhotosOverlay}
							pageType={PAGE_TYPES.PRODUCT}
						/>
					</div>
				) : null}
				<div className='product-wrapper'>
					<ProductOverview
						params={params}
						reviewSectionRef={this.reviewSection}
						product={product}
						disableTranslate={true}
					/>
					<div className='product-html-wrapper'>
						{shortSummary ? (
							<HtmlSection
								id='short-summary-section'
								htmlContent={shortSummary}
								disableTranslate={disableTranslate}
							/>
						) : null}
						<UserStories
							productId={product.get('id')}
							mode='PRODUCT_PAGE'
						/>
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
						{// TODO: What happens if there are 0 reviews but we have ratings. We should still show
						// the rating split. It won't happen in this case.
						topUserReviews.size > 0 ? (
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
						{address ? (
							<div className='details-content-wrapper map-section-wrapper'>
								<div className='sub-header'>
									<LSpan>{strings.PP_HEADING_WHERE}</LSpan>
								</div>
								<div
									className='details-content'
									onClick={this.showMapOverlay}
								>
									<div className='details-content-marker'>
										<EmbedSvg
											path={this.productPageSvg}
											symbolID='location'
										/>
									</div>
									<div className='details-content-address'>
										<p
											className={`product-address ${
												disableTranslate
													? 'notranslate'
													: ''
											}`}
										>
											{address}
										</p>
									</div>
									<div>
										<EmbedSvg
											path={this.productPageSvg}
											symbolID='right-arrow-thin'
										/>
									</div>
								</div>
								{latitude ? (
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
								) : null}
							</div>
						) : null}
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
						<MissingAnyInfo product={product} />
						<div className='similar-product-wrapper'>
							{/* Remove smilar products for localization */}
							{this.props.similarProductIds.size > 0 ? (
								<div className='similar-product-container'>
									<HtmlSection
										heading='Similar Experiences '
										htmlContent=''
										disableTranslate={disableTranslate}
									/>
									<ProductCardGrid
										productIds={
											this.props.similarProductIds
										}
										showCityName={false}
										showMoreText=''
										showMoreLink=''
										className={this.componentName}
										horizontal={true}
									/>
								</div>
							) : null}
						</div>
						<WhyHeadoutStrip placement='productPage' host={host} />
					</div>
				</div>
				<div className='product-footer'>
					<ContentBookButton id={id}/>
				</div>
				<ContentOverlay visible={this.state.overlayVisible}>
					<div className='content-overlay-wrapper'>
						<CustomHeader
							className={this.state.overlayHeaderClass}
							onSVGClick={this.onOverlayCloseClick}
						>
							<div>{this.state.overlayHeader}</div>
						</CustomHeader>
						<div className='overlay-body-container'>
							{this.state.overlayBody}
						</div>
						<div
							className={
								this.state.overlayFooter
									? 'overlay-footer-container'
									: 'overlay-footer-container hidden'
							}
						>
							{this.state.overlayFooter}
						</div>
					</div>
				</ContentOverlay>
				{this.props.product && this.props.currentCity ? (
					<ProductAnalytics
						product={this.props.product}
						currentCity={this.props.currentCity}
					/>
				) : null}
			</div>
		);
	}
}
//
// const asMobileProductPage = asMobileServerPage(serverFunctions);
// const makeMobileProductPage = comp =>
// 	asMobileProductPage(connectProductPage(comp));
//
// const ProductPage = makeMobileProductPage(ProductPageElements);
//
// export default withCookies(ProductPage);

const ProductPage = connectProductPage(ProductPageElements);

export default withCookies(ProductPage);
