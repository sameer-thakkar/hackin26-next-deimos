/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';

/* Components/Containers */
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import EmbedSvg from 'Components/core/common/embedSVG';

/* Constants */
import { strings } from 'Constants/strings';

/* SVG */
import ProductPageSvg from 'Static/svg/product-page.svg';

const renderDiscountedFuturesPitch = () =>
	Object.entries(
		strings.DISCOUNTED_FUTURE.PITCH,
	).map(([key, { HEADING }]) => <li key={key}>{HEADING}</li>);

const FuturesBookingCard = ({ product, onOpenDiscountedFuturesModal }) => {
	const { listingPrice } = product;
	return (
		<div className='futures-booking-card-container'>
			<EmbedSvg
				className='illustration-icon'
				path={ProductPageSvg}
				symbolID='illustration'
			/>
			<LP className='info-heading'>
				{strings.DISCOUNTED_FUTURE.INFO_HEADING}
			</LP>
			<ul className='pitch-section'>{renderDiscountedFuturesPitch()}</ul>
			<div
				className='info-more-container'
				onClick={onOpenDiscountedFuturesModal}
			>
				<LSpan className='info-more'>
					{strings.DISCOUNTED_FUTURE.KNOW_MORE}
				</LSpan>
				<EmbedSvg
					className='right-icon'
					path={ProductPageSvg}
					symbolID='right-arrow'
				/>
			</div>
		</div>
	);
};

FuturesBookingCard.propTypes = {
	product: PropTypes.object,
	onOpenDiscountedFuturesModal: PropTypes.func,
};

export default FuturesBookingCard;
