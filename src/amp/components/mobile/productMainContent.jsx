import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import ProductOverview from './productOverview';
import HtmlSection from '../common/htmlSection';
import ReviewSection from './reviewSection';
import ProductUtils from 'Utils/productUtils';
import Banner from 'Models/banner';
import BannerCarousel from './bannerCarousel';
import ContentBookButton from './contentBookButton';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import ReviewUtils from 'Utils/reviewUtils';
import KeyUtils from 'Utils/keyUtils';

class ProductMainContent extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		topReviews: PropTypes.object.isRequired,
		currentCity: PropTypes.object.isRequired,
		similarProductIds: PropTypes.object,
		citiesMap: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
	};

	constructor(props) {
		super(props);
		if (this.props.product && this.props.topReviews) {
			this.preCalculate(this.props);
		}
	}

	state = {
		overlayVisible: false,
		overlayHeader: 'header stuff',
		overlayBody: 'body stuff',
		overlayFooter: null,
		overlayHeaderClass: '',
	};

	getBanners = () => {
		const { imageUploads } = this.props.product;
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

	preCalculate = props => {
		this.address = ProductUtils.getAddressAsString(props.product);
		this.userReviews = ReviewUtils.getReviewsWithImageUrls(
			props.product.get('id'),
			props.topReviews,
		);
	};

	componentName = 'product-content-page';

	shouldDisableTranslate = () => {
		const { allTags } = this.props.product;
		const { lang } = this.props.location.query;
		if (!lang) return false;
		return Boolean(
			allTags.find(
				tag => tag.toUpperCase() === `lang-${lang}`.toUpperCase(),
			),
		);
	};

	render() {
		const {
			summary,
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
		} = this.props.product;

		const { longitude, latitude } = startLocation;

		const address = ProductUtils.getAddressAsString(this.props.product);
		const summaryHeader = highlights ? 'Summary' : '';
		const userReviews = this.userReviews;
		const { reviewsDetails } = this.props.product;
		const { averageRating, reviewsCount } = reviewsDetails;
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
						/>
					</div>
				) : null}
				<div className='product-wrapper'>
					<ProductOverview
						product={this.props.product}
						disableTranslate={disableTranslate}
					/>
					<div className='product-html-wrapper'>
						{summary ? (
							<HtmlSection
								heading={summaryHeader}
								htmlContent={summary}
								disableTranslate={disableTranslate}
							/>
						) : null}
						{faq ? (
							<HtmlSection
								htmlContent={faq}
								disableTranslate={disableTranslate}
							/>
						) : null}
						{highlights ? (
							<HtmlSection
								heading='Highlights'
								htmlContent={highlights}
								disableTranslate={disableTranslate}
							/>
						) : null}
						{inclusions || exclusions ? (
							<div className='incl-excl-wrapper'>
								{inclusions ? (
									<div className='incl-wrapper'>
										<HtmlSection
											heading='Inclusions'
											htmlContent={inclusions}
											disableTranslate={disableTranslate}
										/>
									</div>
								) : null}
								{exclusions ? (
									<div className='excl-wrapper'>
										<HtmlSection
											htmlContent={exclusions}
											disableTranslate={disableTranslate}
										/>
									</div>
								) : null}
							</div>
						) : null}
						{cancellation ? (
							<HtmlSection
								htmlContent={cancellation}
								disableTranslate={disableTranslate}
							/>
						) : null}
						{additionalInfo ? (
							<HtmlSection
								heading='Additional Information'
								htmlContent={additionalInfo}
								disableTranslate={disableTranslate}
							/>
						) : null}
						{ticketInfo ? (
							<HtmlSection
								heading='My Tickets'
								htmlContent={ticketInfo}
								disableTranslate={disableTranslate}
							/>
						) : null}
						<div className='similar-product-wrapper'>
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
						{address ? (
							<div className='details-content-wrapper map-section-wrapper'>
								<div className='sub-header'>
									<span>Where?</span>
								</div>
								{latitude ? (
									<div className='map-section'>
										<amp-iframe
											width='150'
											height='100'
											sandbox='allow-scripts allow-same-origin'
											layout='responsive'
											src={`https://www.google.com/maps/embed/v1/place?key=${KeyUtils.getGCloudApiKey()}&q=${latitude},${longitude}&zoom=12`} // eslint-disable-line max-len
										/>
									</div>
								) : null}
							</div>
						) : null}
						{userReviews.size > 0 ? (
							<ReviewSection
								product={this.props.product}
								onShowMoreClick={this.showReviewsOverlay}
								userReviews={userReviews}
								averageRating={averageRating}
								collapsed={true}
								totalReviews={reviewsCount}
							/>
						) : null}
						{adhoc ? (
							<HtmlSection
								htmlContent={adhoc}
								disableTranslate={disableTranslate}
							/>
						) : null}
					</div>
				</div>
				<div className='product-footer'>
					<ContentBookButton />
				</div>
			</div>
		);
	}
}

export default ProductMainContent;
