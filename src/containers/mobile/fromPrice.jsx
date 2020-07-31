import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import StateUtils from 'Utils/stateUtils';
import PricingUtils from 'Utils/pricingUtils';
import LeftRightContent from 'Components/mobile/leftRightContent';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Gen from 'Utils/gen';

const FromPriceItem = ({
	booking,
	pricing,
	variantId,
	isDiscountedFutureProductType,
	inventory,
}) => {
	const { selectedDate } = booking;
	let bookingDate = selectedDate;
	if (!selectedDate && !isDiscountedFutureProductType)
		return <span>Select a date.</span>;
	if (isDiscountedFutureProductType) {
		bookingDate = inventory.get('startDate');
	}
	const timeSlots = pricing.getIn(['inventoryMap', bookingDate, variantId]);
	const { priceProfileMap, currency } = pricing;
	let showFrom = false;
	if (timeSlots.size > 1) {
		showFrom = true;
	}
	const {
		price,
		originalPrice,
		discountInPercent: discount,
	} = PricingUtils.getMinPriceTag(timeSlots, priceProfileMap, currency);
	return (
		<div className='from-price-wrapper'>
			{showFrom ? (
				<div>
					<LSpan className='from-text'>{strings.BBC_FROM}</LSpan>
				</div>
			) : null}
			<LeftRightContent
				left={
					<LSpan className='original-price'>
						{originalPrice > price
							? Gen.formatPrice(originalPrice, currency)
							: null}
					</LSpan>
				}
				right={
					<LSpan className='final-price'>
						{Gen.formatPrice(price, currency)}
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
	variantId: PropTypes.string.isRequired,
	isDiscountedFutureProductType: PropTypes.bool,
	inventory: PropTypes.object,
};

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const pricing = StateUtils.getPricing(state, id);
	const booking = StateUtils.getBooking(state, id);
	const isDiscountedFutureProductType = StateUtils.isDiscountedFutureProductType(
		state,
	);
	return {
		id,
		booking,
		pricing,
		isDiscountedFutureProductType,
	};
};

const fromPrice = withRouter(connect(mapStateToProps)(FromPriceItem));

export default fromPrice;
