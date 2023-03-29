import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import LeftRightContent from 'Components/mobile/leftRightContent';

import { formatPrice } from 'Utils/gen';
import { getMinPriceTag } from 'Utils/pricingUtils';
import { getBooking, getPricing } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

const FromPriceItem = ({ booking, pricing, tourId }) => {
	const { selectedDate } = booking;
	let bookingDate = selectedDate;
	if (!selectedDate) return <span>Select a date.</span>;
	const timeSlots = pricing?.inventoryMap?.[bookingDate]?.[tourId];
	const { currency } = pricing;
	let showFrom = false;
	if (timeSlots.length > 1) {
		showFrom = true;
	}
	const {
		price,
		originalPrice,
		discountInPercent: discount,
	} = getMinPriceTag({ inventories: timeSlots, currency });
	return (
		<div className='from-price-wrapper'>
			{showFrom ? (
				<div>
					<LSpan className='from-text'>{strings.FROM}</LSpan>
				</div>
			) : null}
			<LeftRightContent
				left={
					<LSpan className='original-price'>
						{originalPrice > price
							? formatPrice(originalPrice, currency)
							: null}
					</LSpan>
				}
				right={
					<LSpan className='final-price'>
						{formatPrice(price, currency)}
					</LSpan>
				}
			/>
			{discount && discount >= 3 ? (
				<div>
					<LSpan className='discount'>
						{strings.formatString(
							strings.SAVE_PERCENT,
							discount.toFixed(),
						)}
					</LSpan>
				</div>
			) : null}
		</div>
	);
};

FromPriceItem.propTypes = {
	id: PropTypes.string.isRequired,
	pricing: PropTypes.object.isRequired,
	booking: PropTypes.object.isRequired,
	tourId: PropTypes.string.isRequired,
	inventory: PropTypes.object,
};

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	return {
		id,
		booking,
		pricing,
	};
};

const FromPrice = withRouter(connect(mapStateToProps)(FromPriceItem));

export default FromPrice;
