import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import StateUtils from 'Utils/stateUtils';
import PricingUtils from 'Utils/pricingUtils';
import LeftRightContent from 'Components/mobile/leftRightContent';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Gen from 'Utils/gen';

const FromPriceItem = ({ booking, pricing, variantId }) => {
	const { selectedDate } = booking;
	if (!selectedDate) return <span>Select a date.</span>;
	const timeSlots = pricing.getIn(['inventoryMap', selectedDate, variantId]);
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
};

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.params;
	const pricing = StateUtils.getPricing(state, id);
	const booking = StateUtils.getBooking(state, id);
	return {
		id,
		booking,
		pricing,
	};
};

const fromPrice = withRouter(connect(mapStateToProps)(FromPriceItem));

export default fromPrice;
