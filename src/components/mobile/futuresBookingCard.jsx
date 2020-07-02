/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';

/* Components/Containers */
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import EmbedSvg from 'Components/core/common/embedSVG';

/* Constants */
import { strings } from 'Constants/strings';

/* Utils */
import DateUtils from 'Utils/dateUtils';
import ProductUtils from 'Utils/productUtils';

/* SVG */
import ProductPageSvg from 'Static/svg/product-page.svg';

const FuturesBookingCard = ({
	onOpenDiscountedFuturesModal,
	product,
	booking,
}) => {
	const { discountedFuturesListingPrice } = product;
	const { bestDiscount } = discountedFuturesListingPrice;
	const expiryDate = ProductUtils.getVariantRelatedExpiryDate({
		product,
		booking,
	});
	const nextDateForBooking = DateUtils.getDateAfterXDays(30);
	return (
		<div className='futures-card-container'>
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
			<EmbedSvg
				className='confetti-icon'
				path={ProductPageSvg}
				symbolID='confetti-mobile'
			/>
			<div
				className='info-more-container'
				onClick={() => onOpenDiscountedFuturesModal({ showCTA: true })}
			>
				<LSpan className='info-more'>
					{strings.DISCOUNTED_FUTURE.LEARN_MORE}
				</LSpan>
			</div>
		</div>
	);
};

FuturesBookingCard.propTypes = {
	product: PropTypes.object,
	onOpenDiscountedFuturesModal: PropTypes.func,
};

export default FuturesBookingCard;
