import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Map } from 'immutable';
import { Cookies, withCookies } from 'react-cookie';
import { setBookingPeople } from 'Actions/booking';
import BookingUtils from 'Utils/bookingUtils';
import EnvUtils from 'Utils/envUtils';
import PricingUtils from 'Utils/pricingUtils';
import StateUtils from 'Utils/stateUtils';
import Gen from 'Utils/gen';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import NumberPicker from 'Components/core/common/numberPicker';
import { strings } from 'Constants/strings';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import Analytics from 'Utils/analytics';
import { BOOKING_FLOW_TYPE, VARIANT_FLOW_TYPE } from 'Constants/constants';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';

if (!EnvUtils.isServer()) {
	require('Less/mobile/person-selection.less');
}

class PersonSelectionElements extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		breakup: PropTypes.object,
		booking: PropTypes.object.isRequired,
		inventory: PropTypes.object.isRequired,
		selectionMap: PropTypes.object.isRequired,
		onPeopleChange: PropTypes.func.isRequired,
		finalProfilePersons: PropTypes.object.isRequired,
		originalProfilePersons: PropTypes.object.isRequired,
		currency: PropTypes.object.isRequired,
		groupSize: PropTypes.number.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	onPickerChange = (type, value) => {
		const {
			id,
			onPeopleChange,
			selectionMap,
			pricing,
			groupSize,
		} = this.props;
		const updatedSelectionMap = selectionMap.set(type.toUpperCase(), value);
		this.sendAnalyticsEvent(updatedSelectionMap);
		onPeopleChange({
			id,
			pricing,
			people: { selectionMap: updatedSelectionMap, groupSize },
		});
	};

	calcTotal = () => {
		const { finalProfilePersons, selectionMap } = this.props;
		return finalProfilePersons.reduce((sum, profile) => {
			const { type, price } = profile;
			return sum + selectionMap.get(type) * price;
		}, 0.0);
	};

	sendAnalyticsEvent = selectionMap => {
		const { id, booking, pricing } = this.props;
		const { inventoryStructure } = pricing;
		const { selectedDate, selectedTime, selectedTourId } = booking;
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
			paxSelected: selectionMap.toJS(),
			flowType: hasSeatingChart(pricing)
				? BOOKING_FLOW_TYPE.SVG
				: variantFlowType,
		});
	};

	renderProfile = (profile, i, data, isOverlay = false) => {
		const {
			finalProfilePersons,
			originalProfilePersons,
			currency,
			selectionMap,
			inventory,
			pricing,
			id,
			cookies,
		} = this.props;

		const bookingId = parseInt(id, 0);
		const isBroadwayShow = BookingUtils.isBroadwayShow(bookingId);

		const { maxPax: maxNumber } = PricingUtils.getMinMaxPax(
			inventory,
			pricing,
			cookies,
		);
		let minNumber = finalProfilePersons.size > 1 ? 0 : 1;

		if (BookingUtils.isBroadwayShow(bookingId)) {
			minNumber = 2;
		}

		const {
			type,
			displayName,
			price,
			ageFrom,
			ageTo,
			description,
		} = profile;
		const { price: originalPrice } = originalProfilePersons.get(i);
		let selectionCount = selectionMap.get(type) || minNumber;

		if (selectionCount === 1 && isBroadwayShow) {
			selectionCount = 2;
			this.onPickerChange(type, 2);
		} else if (selectionCount % 2 === 1 && isBroadwayShow) {
			selectionCount -= 1;
			this.onPickerChange(type, selectionCount);
		}

		const showPrice = price * (isOverlay ? 1 : selectionCount);
		const profileText = description || Gen.getProfileText(ageFrom, ageTo);

		return (
			<div key={type} className='person-profile'>
				<div className='profile-description'>
					<LP className='profile-type'>
						{strings.CP_PERSON_TYPES[type].singular || displayName}
					</LP>
					<p className='profile-text'>{profileText}</p>
					<div className='price-tag'>
						<p className='final-price'>
							{' '}
							{Gen.formatPrice(price, currency)}{' '}
							{isOverlay ? 'each' : ''}
						</p>
						<p className='original-price'>
							{originalPrice > price
								? Gen.formatPrice(originalPrice, currency)
								: null}
						</p>
					</div>
				</div>
				<NumberPicker
					value={selectionCount}
					minValue={minNumber}
					maxValue={maxNumber}
					onChange={value => {
						this.onPickerChange(type, value);
					}}
					step={isBroadwayShow ? 2 : 1}
				/>
				<div className='profile-price'>
					<p className='list-price'>
						{' '}
						{Gen.formatPrice(showPrice, currency)}{' '}
						{isOverlay ? 'each' : ''}
					</p>
				</div>
			</div>
		);
	};

	render() {
		const { finalProfilePersons, breakup, currency } = this.props;
		return (
			<div className='mobile-person-selection'>
				{finalProfilePersons.map(this.renderProfile)}
				{breakup ? (
					<div className='total-price-wrapper'>
						<div className='split-left'>
							<LSpan>{strings.CP_TOTAL}</LSpan>
						</div>
						<div className='split-right'>
							<span>
								{Gen.formatPrice(this.calcTotal(), currency)}
							</span>
						</div>
					</div>
				) : null}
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
	const breakup = StateUtils.getBreakup(state, String(id));
	const inventory = BookingUtils.getSelectedInventory(pricing, booking);
	const selectionMap = booking.get('selectionMap') || new Map();
	const groupSize = booking.get('groupSize') || 0;
	const originalPriceProfileId = inventory.get('originalPriceProfileId');
	const priceProfile = BookingUtils.getPriceProfile(pricing, booking);
	const finalProfilePersons = priceProfile.get('persons');
	const originalProfilePersons = pricing.getIn([
		'priceProfileMap',
		String(originalPriceProfileId),
		'persons',
	]);

	return {
		id,
		location,
		currentCity: state.getIn(['city', 'citiesMap', currentCityCode]),
		currentCityCode,
		product,
		inventory,
		breakup,
		pricing: state.getIn(['pricingStore', 'byProductId', String(id)]),
		booking: StateUtils.getBooking(state, String(id)),
		selectionMap,
		finalProfilePersons,
		originalProfilePersons,
		groupSize,
		currency: product.get('currency'),
	};
};

const mapDispatchToProps = dispatch => ({
	onPeopleChange({ id, pricing, people }) {
		dispatch(setBookingPeople({ id, pricing, people }));
	},
});

const PersonSelection = withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(PersonSelectionElements),
	),
);

export default PersonSelection;
