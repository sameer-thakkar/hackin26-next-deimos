/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
/* Utilities */
import StateUtils from 'Utils/stateUtils';
import PricingUtils from 'Utils/pricingUtils';
/* Components */
import LeftRightContent from 'Components/mobile/leftRightContent';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';

class FromPriceItem extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		variantId: PropTypes.string.isRequired,
	};
	getFromTimeObject = (booking, pricing, selectedDate, variantId) => {
		const timeSlots = pricing.getIn([
			'inventoryMap',
			selectedDate,
			variantId,
		]);
		const { priceProfileMap, currency } = pricing;
		let showFrom = false;
		if (timeSlots.size > 1) {
			showFrom = true;
		}
		const minPriceTag = PricingUtils.getMinPriceTag(
			timeSlots,
			priceProfileMap,
			currency,
		);
		return {
			showFrom,
			price: minPriceTag.get('price'),
			originalPrice: minPriceTag.get('originalPrice'),
			discount: minPriceTag.get('discountInPercent'),
			currency: currency.get('localSymbol'),
		};
	};
	render = () => {
		const { booking, pricing, variantId } = this.props;
		const { selectedDate } = booking;
		if (!selectedDate) return <span>Yo! Select a date.</span>;
		const fromPrice = this.getFromTimeObject(
			booking,
			pricing,
			selectedDate,
			variantId,
		);
		const {
			showFrom,
			price,
			originalPrice,
			discount,
			currency,
		} = fromPrice;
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
								? `${currency}${originalPrice}`
								: null}
						</LSpan>
					}
					right={
						<LSpan className='final-price'>
							{currency}
							{price}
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
}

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
