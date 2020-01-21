import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Map } from 'immutable';
import { Cookies, withCookies } from 'react-cookie';
import { BOOKING_FLOW_TYPE, VARIANT_FLOW_TYPE } from 'Constants/constants';
import { setBookingPeople } from 'Actions/booking';
import BookingUtils from 'Utils/bookingUtils';
import EnvUtils from 'Utils/envUtils';
import StateUtils from 'Utils/stateUtils';
import Gen from 'Utils/gen';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import Analytics from 'Utils/analytics';
import PricingUtils from 'Utils/pricingUtils';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';

if (!EnvUtils.isServer()) {
	require('Less/mobile/group-selection.less');
}

class GroupSelectionElements extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		inventory: PropTypes.object.isRequired,
		finalProfileGroups: PropTypes.object.isRequired,
		originalProfileGroups: PropTypes.object.isRequired,
		groupSize: PropTypes.number.isRequired,
		currency: PropTypes.object.isRequired,
		onPeopleChange: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	componentDidMount() {
		this.selectDefaultGroupSize();
	}

	onDropdownSelect = i => {
		const {
			finalProfileGroups,
			onPeopleChange,
			product,
			pricing,
			booking: { selectionMap },
		} = this.props;
		const { id } = product;
		this.setState({ selectedIndex: i });
		const { people } = finalProfileGroups.get(i);
		this.sendAnalyticsEvent(people);
		onPeopleChange({
			id,
			pricing,
			people: { selectionMap, groupSize: people },
		});
	};

	getValidProfileGroups = () => {
		const { inventory, pricing, cookies, finalProfileGroups } = this.props;
		const { minPax, maxPax } = PricingUtils.getMinMaxPax(
			inventory,
			pricing,
			cookies,
		);
		return finalProfileGroups.filter(
			({ people }) => people >= minPax && people <= maxPax,
		);
	};

	sendAnalyticsEvent = groupSize => {
		const { booking, pricing } = this.props;
		const { inventoryStructure } = pricing;
		const { id, selectedDate, selectedTime, selectedTourId } = booking;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		const variantFlowType = isMultiVariant
			? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
			: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW;
		// Analytics Mobile Events # Pax Selected: VARIANT FLOW
		Analytics.trackEvent({
			eventName: 'Pax Selected',
			tourGroupId: id,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedTourId,
			paxSelected: { groupSize },
			flowType: hasSeatingChart(pricing)
				? BOOKING_FLOW_TYPE.SVG
				: variantFlowType,
		});
	};

	selectDefaultGroupSize = () => {
		const validProfileGroups = this.getValidProfileGroups();
		if (validProfileGroups.size) {
			this.onDropdownSelect(0);
		}
	};

	render() {
		const { originalProfileGroups, currency, booking } = this.props;
		const { groupSize } = booking;
		const validProfileGroups = this.getValidProfileGroups();
		return (
			<div className='mobile-group-selection'>
				{validProfileGroups.map((profile, i) => {
					const { people, price } = profile;
					const { price: originalPrice } = originalProfileGroups.get(
						i,
					);
					const formattedPrice = Gen.formatPrice(price, currency);
					return (
						<div
							className='group-selection-item'
							key={i}
							onClick={() => this.onDropdownSelect(i)}
						>
							<div
								className={`group-item-radio ${
									groupSize === people ? 'highlighted' : ''
								}`}
							>
								<div className='group-item-radio-inside' />
							</div>
							<p className='label'>Group of {people}</p>
							<div className='price-tag'>
								<p className='original-price'>
									{originalPrice > price
										? Gen.formatPrice(
												originalPrice,
												currency,
										  )
										: null}
								</p>
								<p className='listing-price'>
									{formattedPrice}
								</p>
							</div>
						</div>
					);
				})}
				<p className='group-selection-info'>
					* Price displayed is total for the group
				</p>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
	const location = ownProps.location;
	const currentCityCode = state.get('city').get('currentCityCode');
	const product = StateUtils.getProduct(state, String(id));
	const booking = StateUtils.getBooking(state, String(id));
	const pricing = StateUtils.getPricing(state, String(id));
	const inventory = BookingUtils.getSelectedInventory(pricing, booking);
	const selectionMap = booking.get('selectionMap') || new Map();
	const groupSize = booking.get('groupSize') || 0;
	const originalPriceProfileId = inventory.get('originalPriceProfileId');
	const priceProfile = BookingUtils.getPriceProfile(pricing, booking);
	const finalProfileGroups = priceProfile.get('groups');
	const originalProfileGroups = pricing.getIn([
		'priceProfileMap',
		String(originalPriceProfileId),
		'groups',
	]);

	return {
		id,
		location,
		currentCity: state.getIn(['city', 'citiesMap', currentCityCode]),
		currentCityCode,
		product,
		pricing,
		booking,
		inventory,
		selectionMap,
		finalProfileGroups,
		originalProfileGroups,
		groupSize,
		currency: product.get('currency'),
	};
};
const mapDispatchToProps = dispatch => ({
	onPeopleChange({ id, pricing, people }) {
		dispatch(setBookingPeople({ id, pricing, people }));
	},
});

const GroupSelection = withRouter(
	withCookies(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(GroupSelectionElements),
	),
);

export default GroupSelection;
