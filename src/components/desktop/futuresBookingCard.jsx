/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';

/* Components/Containers */
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import TourBasicPriceWrapper from 'Components/desktop/tourBasicPriceWrapper';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import FullWidthButton from 'Components/desktop/bookButton';

/* Constants */
import { strings } from 'Constants/strings';

/* Utils */
import DateUtils from 'Utils/dateUtils';
import ProductUtils from 'Utils/productUtils';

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
	const expiryDate = ProductUtils.getVariantRelatedExpiryDate({
		product,
		booking,
	});
	const nextDateForBooking = DateUtils.getDateAfterXDays(30);
	return (
		<div
			className={`futures-card-container ${
				!listingPrice ? 'no-margin' : ''
			}`}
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
			<div className='description-text-container'>
				<LSpan className='description-text'>
					{strings.formatString(
						strings.DISCOUNTED_FUTURE.BANNER_DESCRIPTION,
						nextDateForBooking,
						expiryDate,
					)}
				</LSpan>
			</div>
			<div
				className='info-more-container'
				onClick={onOpenDiscountedFuturesModal}
			>
				<LSpan className='info-more'>
					{strings.DISCOUNTED_FUTURE.LEARN_MORE}
				</LSpan>
			</div>
			<TourBasicPriceWrapper
				product={product}
				isDiscountedFutures={true}
			/>
			<FullWidthButton
				text={strings.DISCOUNTED_FUTURE.CTA_TEXT}
				onClick={handleDiscountedFuturesCTA}
				product={product}
				lang={lang}
			/>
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
