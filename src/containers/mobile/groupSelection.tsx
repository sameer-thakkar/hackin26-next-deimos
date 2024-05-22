import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import { trackEvent } from 'Utils/analytics';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';
import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { formatPrice } from 'Utils/gen';
import { getMinMaxPaxForPaxType, getTour } from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setBookingPeople } from 'Actions/booking';

import {
	BOOKING_FLOW_TYPE,
	PAX_TYPES,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const MobileGroupSelection = styled.div`
	margin-top: -0.375rem;
	padding: 0 1.5rem 1.5rem;

	.group-item-radio {
		width: 1.25rem;
		height: 1.25rem;
		margin-right: 0.5rem;
		border-radius: 50%;
		border: 1px solid ${colors.GREY_DS.G5};

		&.highlighted {
			border: 6px solid ${colors.PURPS};
		}
	}

	.group-selection-item {
		display: inline-flex;
		align-items: center;
		box-sizing: border-box;
		height: 3.125rem;
		min-width: 100%;
		padding: 1rem 0 1.25rem;
		border-bottom: 1px dashed ${colors.GREY_DS.G6};

		&.last-item {
			border-style: solid;
		}

		.label {
			color: ${colors.GREY_DS.G2};
			text-align: left;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		.original-price {
			margin-top: 0.25rem;
			margin-left: 0.25rem;
			color: ${colors.GREY_DS.G4};
			align-self: inherit;
			font-size: 0.6875rem;
			margin-right: 0.1875rem;
			text-align: right;
			text-decoration: line-through;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}

		.listing-price {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};
		}

		.price-tag {
			display: flex;
			flex: 1;
			flex-direction: row;
			justify-content: flex-end;
		}
	}

	.group-selection-info {
		margin: 1rem 0;
		color: ${colors.GREY_DS.G2};
		text-align: right;
		width: 100%;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

type GroupSelectionElementsProps = {
	id: string;
	product: any;
	booking: any;
	pricing: any;
	inventory: any;
	groupSize: number;
	currency: any;
	onPeopleChange: (...args: any[]) => any;
	cookies: any;
};

type GroupSelectionElementsState = any;

class GroupSelectionElements extends React.Component<
	GroupSelectionElementsProps,
	GroupSelectionElementsState
> {
	componentDidMount() {
		this.selectDefaultGroupSize();
	}

	onGroupSelection = (i: any) => {
		const {
			id,
			onPeopleChange,
			pricing,
			booking: { selectionMap },
		} = this.props;
		this.setState({ selectedIndex: i });
		const finalProfileGroups = this.getValidProfileGroups();
		const { people } = finalProfileGroups?.[i] ?? {};
		this.sendAnalyticsEvent(people);
		onPeopleChange({
			id,
			pricing,
			people: { selectionMap, groupSize: people },
		});
	};

	getValidProfileGroups = () => {
		// @ts-expect-error TS(2339): Property 'finalProfileGroups' does not exist on ty... Remove this comment to see the full error message
		const { inventory, finalProfileGroups, pricing } = this.props;
		const { paxAvailability, tourId, paxValidation } = inventory;
		const tour = getTour(pricing, tourId);
		const { minPax, maxPax } = getMinMaxPaxForPaxType({
			paxValidation,
			paxAvailability,
			paxType: PAX_TYPES.GROUP,
			tour,
		});

		return finalProfileGroups.filter(
			(group: any) => group?.people >= minPax && group?.people <= maxPax,
		);
	};

	sendAnalyticsEvent = (groupSize: any) => {
		const { booking, pricing, product } = this.props;
		const { id, selectedDate, selectedTime, selectedTourId } = booking;
		const isMultiVariant = hasMultipleAvailableVariants(product);
		const tourFlowType = isMultiVariant
			? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
			: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;
		trackEvent({
			eventName: 'Pax Selected',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			'Pax Type': 'Group',
			'Pax Count': groupSize,
			'Flow Type': hasSeatingChart(pricing)
				? BOOKING_FLOW_TYPE.SVG
				: tourFlowType,
		});
	};

	selectDefaultGroupSize = () => {
		const validProfileGroups = this.getValidProfileGroups();
		if (validProfileGroups.length) {
			this.onGroupSelection(0);
		}
	};

	render() {
		const { currency, booking } = this.props;
		const { groupSize } = booking;
		const validProfileGroups = this.getValidProfileGroups();

		return (
			<MobileGroupSelection className='mobile-group-selection'>
				{validProfileGroups.map((profile: any, i: any) => {
					const {
						people,
						listingPrice: price,
						retailPrice: originalPrice,
					} = profile;
					const formattedPrice = formatPrice(price, currency);

					return (
						<div
							className={`group-selection-item ${
								i === validProfileGroups.length - 1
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

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const currentCityCode = state?.city?.currentCityCode;
	const product = getProduct(state, String(id));
	const booking = getBooking(state, String(id));
	const pricing = getPricing(state, String(id));
	const inventory = getSelectedInventory(pricing, booking);
	const selectionMap = booking?.selectionMap || {};
	const groupSize = booking?.groupSize || 0;
	const priceProfile = getPriceProfile(pricing, booking);
	const finalProfileGroups = priceProfile?.groups;

	return {
		id,
		location,
		currentCity: state?.city?.citiesMap?.[currentCityCode],
		currentCityCode,
		product,
		pricing,
		booking,
		inventory,
		selectionMap,
		finalProfileGroups,
		groupSize,
		currency: product?.currency,
	};
};

const mapDispatchToProps = {
	onPeopleChange: setBookingPeople,
};

const GroupSelection = withRouter(
	// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(GroupSelectionElements),
	),
);

export default GroupSelection;
