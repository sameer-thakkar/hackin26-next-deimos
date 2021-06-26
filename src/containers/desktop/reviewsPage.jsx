import React from 'react';
import Link from 'next/link';
import Router from 'next/router';
import withCookies from 'HOC/withCookies';
import ReviewsPageBase, { connectReviewsPage } from '../common/reviewsPage';
import ReviewSection from 'Components/desktop/reviewSection';
import WishlistModal from 'Components/desktop/wishlistModal';
import PageLoader from 'Components/common/pageLoader';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import { getURLSlugForEntity } from 'Utils/productUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import HeadoutPitch from 'Components/common/headoutPitch';
import BookButtonCard from './bookButtonCard';
import HelmetUtilities from 'Utils/helmetUtils';
import Conditional from 'Components/common/conditional';
import FuturesBookingCard from 'Components/desktop/futuresBookingCard';
import { handleDiscountedFuturesCTA } from 'Containers/common/productPage';
import SideBarAlert from 'Components/desktop/sideBarAlert';
import {
	ALERT_TYPE,
	INVENTORY_ALERT,
	REWRITE_NORMALISED_HREF_MAP,
} from 'Constants/constants';
import { sendAlertData } from 'Utils/subscriptionUtils';
import Sticky from 'Components/common/sticky';

class ReviewsPageElements extends ReviewsPageBase {
	userReviews = getReviewsWithImageUrls(
		this.props.product.get('id'),
		this.props.reviews,
	);

	componentName = 'reviews-page';

	render() {
		const {
			product,
			reviews,
			params,
			host,
			onOpenDiscountedFuturesModal,
			helmetFunctions,
			cookies,
			booking,
		} = this.props;
		if (!product || !reviews || !booking) {
			return <PageLoader />;
		}

		const {
			id,
			name,
			discountedFuturesListingPrice,
			listingPrice,
			city,
		} = product;
		const { code } = city;
		const isInventoryAvailable = Boolean(listingPrice);
		const isDiscountedFuturesAvailable = Boolean(
			discountedFuturesListingPrice,
		);
		const { lang } = params;
		const productLink = getURLSlugForEntity({
			product,
			paramLang: lang,
			relative: true,
		});
		const redirectScrollToVariantSection = productLink =>
			Router.replace(
				REWRITE_NORMALISED_HREF_MAP.EXPERIENCE_PAGE,
				`${productLink}?variantId=UNSELECTED`,
			);

		return (
			<div>
				<HelmetUtilities {...helmetFunctions} />
				<div className='reviews-page-wrapper'>
					<div className='reviews-wrapper-top'>
						<div className='reviews-wrapper'>
							<div className='product-nav'>
								<LSpan>
									<h1>{`${strings.RP_REVIEWS_FOR}${name}`}</h1>
								</LSpan>
								<Link
									className='product-link'
									href={productLink}
								>
									<a className='product-link'>
										<span>{strings.BROWSE_PRODUCT}</span>
									</a>
								</Link>
							</div>
							<div className='product-wrapper'>
								{this.userReviews.size > 0 ? (
									<ReviewSection
										params={params}
										userReviews={this.userReviews}
										showCount={20}
										product={product}
									/>
								) : null}
							</div>
						</div>
						<div style={{ width: '33em', marginLeft: '1px' }}>
							<Sticky>
								<div className='product-wrapper-right'>
									<Conditional if={listingPrice}>
										<BookButtonCard
											cookies={cookies}
											product={product}
											host={host}
											scrollToVariantSection={() =>
												redirectScrollToVariantSection(
													productLink,
												)
											}
										/>
									</Conditional>
									<Conditional
										if={
											discountedFuturesListingPrice &&
											!listingPrice
										}
									>
										<FuturesBookingCard
											product={product}
											onOpenDiscountedFuturesModal={
												onOpenDiscountedFuturesModal
											}
											handleDiscountedFuturesCTA={
												handleDiscountedFuturesCTA
											}
											booking={booking}
										/>
									</Conditional>
									{isInventoryAvailable ||
									isDiscountedFuturesAvailable ? (
										''
									) : (
										<SideBarAlert
											tourId={id}
											imageSvgSymbol='emailBox'
											alertHeader={
												strings.INVENTORY_ALERT
													.ALERT_HEADER
											}
											alertContent={
												strings.INVENTORY_ALERT
													.ALERT_CONTENT
											}
											buttonText={
												strings.INVENTORY_ALERT
													.BUTTON_TEXT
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
								</div>
							</Sticky>
						</div>
					</div>
				</div>
				<WishlistModal />
			</div>
		);
	}
}

const makeDesktopReviewsPage = comp => withCookies(connectReviewsPage(comp));

const ReviewsPage = makeDesktopReviewsPage(ReviewsPageElements);

export default ReviewsPage;
