import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { Map } from 'immutable';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import withCookies from 'HOC/withCookies';
import { BOOKING_FLOW_TYPE, TOUR_FLOW_TYPE } from 'Constants/constants';
import { setBookingPeople } from 'Actions/booking';
import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { formatPrice } from 'Utils/gen';
import { hasSeatingChart, isSingleTourProduct } from 'Utils/bookingFlowUtils';
import { getMinMaxPax } from 'Utils/pricingUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { trackEvent } from 'Utils/analytics';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const MobileGroupSelection = styled.div`
	margin-top: -0.6rem;
	padding: 0 2.4rem 2.4rem;

	.group-item-radio {
		width: 2rem;
		height: 2rem;
		margin-right: 0.8rem;
		border-radius: 50%;
		border: 1px solid ${colors.GREY_DS.G5};

		&.highlighted {
			border: 6px solid ${colors.PURPS};
		}
	}

	.group-selection-item {
		padding: 1.6rem 0 2rem;
		border-bottom: 1px dashed ${colors.GREY_DS.G6};

		&.last-item {
			border-style: solid;
		}

		.label {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		.original-price {
			margin-top: 0.4rem;
			margin-left: 0.4rem;
			color: ${colors.GREY_DS.G4};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}

		.listing-price {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};
		}
	}

	.group-selection-info {
		margin: 1.6rem 0;
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

class GroupSelectionElements extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		inventory: PropTypes.object.isRequired,
		finalProfileGroups: PropTypes.object.isRequired,
		originalProfileGroups: PropTypes.object.isRequired,
		groupSize: PropTypes.number.isRequired,
		currency: PropTypes.object.isRequired,
		onPeopleChange: PropTypes.func.isRequired,
		cookies: PropTypes.object.isRequired,
	};

	componentDidMount() {
		this.selectDefaultGroupSize();
	}

	onGroupSelection = i => {
		const {
			id,
			finalProfileGroups,
			onPeopleChange,
			pricing,
			booking: { selectionMap },
		} = this.props;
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
		const { minPax, maxPax } = getMinMaxPax(inventory, pricing, cookies);
		return finalProfileGroups.filter(
			group =>
				group?.get('people') >= minPax &&
				group?.get('people') <= maxPax,
		);
	};

	sendAnalyticsEvent = groupSize => {
		const { booking, pricing } = this.props;
		const { inventoryStructure } = pricing;
		const { id, selectedDate, selectedTime, selectedTourId } = booking;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		const tourFlowType = isMultiTour
			? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
			: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;
		trackEvent({
			eventName: 'Pax Selected',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			paxSelected: { groupSize },
			'Flow Type': hasSeatingChart(pricing)
				? BOOKING_FLOW_TYPE.SVG
				: tourFlowType,
		});
	};

	selectDefaultGroupSize = () => {
		const validProfileGroups = this.getValidProfileGroups();
		if (validProfileGroups.size) {
			this.onGroupSelection(0);
		}
	};

	render() {
		const { originalProfileGroups, currency, booking } = this.props;
		const { groupSize } = booking;
		const validProfileGroups = this.getValidProfileGroups();

		return (
			<MobileGroupSelection className='mobile-group-selection'>
				{validProfileGroups.map((profile, i) => {
					const { people, price } = profile;
					const { price: originalPrice } = originalProfileGroups.get(
						i,
					);
					const formattedPrice = formatPrice(price, currency);

					return (
						<div
							className={`group-selection-item ${
								i === validProfileGroups.size - 1
									? 'last-item'
									: ''
							}`}
							key={i}
							onClick={() => this.onGroupSelection(i)}
						>
							<div
								className={`group-item-radio ${
									groupSize === people ? 'highlighted' : ''
								}`}
							></div>
							<p className='label'>Group of {people}</p>
							<div className='price-tag'>
								<p className='original-price'>
									{originalPrice > price
										? formatPrice(originalPrice, currency)
										: null}
								</p>
								<p className='listing-price'>
									{formattedPrice}
								</p>
							</div>
						</div>
					);
				})}
				<p className='group-selection-info mt-2'>
					* {strings.GROUP_PRICE_DISPLAYED}
				</p>
			</MobileGroupSelection>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const currentCityCode = state.get('city').get('currentCityCode');
	const product = getProduct(state, String(id));
	const booking = getBooking(state, String(id));
	const pricing = getPricing(state, String(id));
	const inventory = getSelectedInventory(pricing, booking);
	const selectionMap = booking.get('selectionMap') || new Map();
	const groupSize = booking.get('groupSize') || 0;
	const originalPriceProfileId = inventory.get('originalPriceProfileId');
	const priceProfile = getPriceProfile(pricing, booking);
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

const mapDispatchToProps = {
	onPeopleChange: setBookingPeople,
};

const GroupSelection = withRouter(
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(GroupSelectionElements),
	),
);

export default GroupSelection;
