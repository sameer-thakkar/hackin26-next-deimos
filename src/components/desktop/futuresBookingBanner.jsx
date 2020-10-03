/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
/* Components/Containers */
import LP from 'Components/common/localizedTags/localizedParagraph';
import TourBasicPriceWrapper from 'Components/desktop/tourBasicPriceWrapper';
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';
/* Utils */
import { getDateAfterXDays } from 'Utils/dateUtils';
import { getVariantRelatedExpiryDate } from 'Utils/productUtils';
import { ConfettiSvg } from 'Assets/svg/productPage';

const FuturesBookingCard = ({
	product,
	onOpenDiscountedFuturesModal,
	handleDiscountedFuturesCTA,
	router,
	booking,
}) => {
	const { listingPrice, discountedFuturesListingPrice } = product;
	const {
		query: { lang },
	} = router;
	const { bestDiscount } = discountedFuturesListingPrice;
	const expiryDate = getVariantRelatedExpiryDate({
		product,
		booking,
	});
	const nextDateForBooking = getDateAfterXDays(30);
	return (
		<div
			className={`futures-booking-banner-container ${
				!listingPrice ? 'no-margin' : ''
			}`}
		>
			<div
				className='content-description'
				onClick={onOpenDiscountedFuturesModal}
			>
				<LP className='info-heading'>
					{strings.DISCOUNTED_FUTURE.BANNER_HEADING}
				</LP>
				<LP className='info-heading'>
					{strings.formatString(
						strings.DISCOUNTED_FUTURE.BANNER_SUBHEADING,
						bestDiscount,
					)}
				</LP>
				<LSpan className='description-text'>
					{strings.formatString(
						strings.DISCOUNTED_FUTURE.BANNER_DESCRIPTION,
						nextDateForBooking,
						expiryDate,
					)}
				</LSpan>
				<div className='info-more-container'>
					<LSpan className='info-more'>
						{strings.DISCOUNTED_FUTURE.LEARN_MORE}
					</LSpan>
				</div>
			</div>
			<div className='price-section'>
				<ConfettiSvg className='confetti-icon' />
				<TourBasicPriceWrapper
					product={product}
					isDiscountedFutures={true}
					isDiscountedFuturesBanner
				/>
				<div
					className='button-wrapper'
					onClick={() =>
						handleDiscountedFuturesCTA({ product, lang })
					}
				>
					<LSpan className='text'>
						{strings.DISCOUNTED_FUTURE.CTA_GET_THIS}
					</LSpan>
				</div>
			</div>
		</div>
	);
};

FuturesBookingCard.propTypes = {
	product: PropTypes.object,
	onOpenDiscountedFuturesModal: PropTypes.func,
	handleDiscountedFuturesCTA: PropTypes.func,
	booking: PropTypes.object,
};

export default withRouter(FuturesBookingCard);
