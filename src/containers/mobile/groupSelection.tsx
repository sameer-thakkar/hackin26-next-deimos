import React, { useMemo } from 'react';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';
import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { getBooking, setBookingPeople } from 'Utils/crossSell/stateSelectors';
import { formatPrice } from 'Utils/currencyUtils';
import { getMinMaxPaxForPaxType, getTour } from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import { getPricing, getProduct } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	BOOKING_FLOW_TYPE,
	PAX_TYPES,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const MobileGroupSelection = styled.div`
	margin-top: -0.375rem;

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
		align-items: flex-start;
		box-sizing: border-box;
		min-width: 100%;
		padding: 1.25rem 0 1.25rem;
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
			margin-top: 0.125rem;
			color: ${colors.GREY_DS.G3};
			align-self: inherit;
			font-size: 0.6875rem;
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
			flex-direction: column-reverse;
			align-items: flex-end;
		}
	}

	.group-selection-info {
		margin: 1rem 0 1.5rem;
		color: ${colors.GREY_DS.G2};
		text-align: left;
		width: 100%;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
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
	isCrossSell?: boolean;
	hideDiscountEntities?: boolean;
	trackOnPeopleChange?: (count?: any, type?: any) => void;
	intl: TIntlAdapter;
};

type GroupSelectionElementsState = any;

class GroupSelectionElements extends React.Component<
	GroupSelectionElementsProps,
	GroupSelectionElementsState
> {
	componentDidMount() {
		const {
			booking: { groupSize },
		} = this.props;

		if (groupSize < 1) {
			this.selectDefaultGroupSize();
		}
	}

	onGroupSelection = (i: any) => {
		const {
			id,
			onPeopleChange,
			pricing,
			booking: { selectionMap },
			trackOnPeopleChange,
			isCrossSell,
		} = this.props;

		this.setState({ selectedIndex: i });

		const finalProfileGroups = this.getValidProfileGroups();
		const { people } = finalProfileGroups?.[i] ?? {};

		this.sendAnalyticsEvent(people);

		onPeopleChange(
			{
				id,
				pricing,
				people: { selectionMap, groupSize: people },
			},
			isCrossSell,
		);

		trackOnPeopleChange?.(people, 'Group');
	};

	getValidProfileGroups = () => {
		// @ts-expect-error TS(2339): Property 'finalProfileGroups' does not exist on ty... Remove this comment to see the full error message
		const { inventory, finalProfileGroups, pricing } = this.props;
		const { paxAvailability, tourId, paxValidation } = inventory ?? {};
		const tour = getTour(pricing, tourId);
		const { minPax, maxPax } = getMinMaxPaxForPaxType({
			paxValidation,
			paxAvailability,
			paxType: PAX_TYPES.GROUP,
			tour,
		});

		return finalProfileGroups?.filter(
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
		const {
			currency,
			booking,
			hideDiscountEntities = false,
			intl,
		} = this.props;
		const { groupSize } = booking;
		const validProfileGroups = this.getValidProfileGroups();

		return (
			<MobileGroupSelection className='mobile-group-selection'>
				{validProfileGroups.map((profile: any, i: any) => {
					const {
						people,
						listingPrice: price,
						retailPrice: originalPrice,
					} = profile ?? {};
					const formattedPrice = formatPrice(price, currency);
					const showOriginalPrice =
						originalPrice > price && !hideDiscountEntities;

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
							<p className='label'>
								{intl.formatMessage('GROUP_OF', people)}
							</p>
							<div className='price-tag'>
								<Conditional if={showOriginalPrice}>
									<p className='original-price'>
										{formatPrice(originalPrice, currency)}
									</p>
								</Conditional>
								<p className='listing-price'>
									{formattedPrice}
								</p>
							</div>
						</div>
					);
				})}
				<p className='group-selection-info mt-2'>
					* {intl.t('GROUP_PRICE_DISPLAYED')}
				</p>
			</MobileGroupSelection>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const id = ownProps?.id ?? ownProps?.router?.query?.id;
	const { isCrossSell } = ownProps ?? {};
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const zState = ownProps?.zState ?? {};
	const currentCityCode = getZCurrentCityCode(zState as any);
	const product = getProduct(state, String(id));
	const booking = getBooking(state, String(id), isCrossSell);
	const pricing = getPricing(state, String(id));
	const inventory = getSelectedInventory(pricing, booking);
	const selectionMap = booking?.selectionMap || {};
	const groupSize = booking?.groupSize || 0;
	const priceProfile = getPriceProfile(pricing, booking);
	const finalProfileGroups = priceProfile?.groups;

	return {
		id,
		location,
		currentCity: getZCurrentCity(zState as any),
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

const GroupSelectionWithIntl = (
	props: Omit<GroupSelectionElementsProps, 'intl'>,
) => {
	const intl = useIntlAdapter();
	return <GroupSelectionElements {...props} intl={intl} />;
};

const selectGroupSelectionZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
	cities: getZCitiesMap(state),
});

const ConnectedGroupSelection = (ownProps: any) => {
	const zState = useZStore(selectGroupSelectionZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps)) {
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		}
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return (
		<GroupSelectionWithIntl
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

const GroupSelection = withRouter(withCookies(ConnectedGroupSelection));

export default GroupSelection;
