import React from 'react';
import { connect } from 'react-redux';

import TourGroupSelection from 'Components/common/groupSelection';
import TourPersonSelection from 'Components/common/oldTourPersonSelection';

import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getPeopleSelectionsFromProduct } from 'Utils/pricingUtils';
import {
	getPricing,
	getProduct,
	getSelectedTourDate,
	getSelectedTourTime,
	getTourGroupSize,
	getTourSelectionMap,
} from 'Utils/stateUtils';

import { setTourPeople } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { FLEXIBLE_START_TIME, PROFILE_TYPE } from 'Constants/constants';

type TourPeopleSectionProps = {
	id: string;
	tourId: number;
	pricing: any;
	product: string;
	selectedTourDate: string;
	selectedTourTime: string;
	tourSelectionMap: any;
	tourGroupSize: number;
	changeTourPeople: (...args: any[]) => any;
};

const TourPeopleSection = ({
	id,
	tourId,
	selectedTourDate,
	selectedTourTime,
	tourSelectionMap,
	tourGroupSize,
	pricing,
	product,
	changeTourPeople,
}: TourPeopleSectionProps) => {
	const { inventoryMapByTourDate } = pricing;
	// @ts-expect-error TS(2339): Property 'currency' does not exist on type 'String... Remove this comment to see the full error message
	const { currency } = product;
	const inventorySlots = inventoryMapByTourDate?.[tourId]?.[selectedTourDate];
	// @ts-expect-error TS(7034): Variable 'inventory' implicitly has type 'any' in ... Remove this comment to see the full error message
	let inventory;
	if (selectedTourTime === FLEXIBLE_START_TIME) {
		inventory = inventorySlots?.[0];
	} else {
		inventory = inventorySlots?.find(
			(inv: any) => inv?.startTime === selectedTourTime,
		);
	}

	React.useEffect(() => {
		// @ts-expect-error TS(7005): Variable 'inventory' implicitly has an 'any' type.
		if (!inventory || tourSelectionMap || tourGroupSize) return;
		const people = getPeopleSelectionsFromProduct(inventory, pricing);
		changeTourPeople({ id, tourId, pricing, people }, false);
	}, [
		inventory,
		pricing,
		changeTourPeople,
		id,
		tourId,
		tourSelectionMap,
		tourGroupSize,
	]);

	if (!inventory || !tourSelectionMap || isNaN(tourGroupSize)) return null;

	const { priceProfile, paxValidation } = inventory;
	const {
		priceProfileType,
		persons: finalProfilePersons,
		groups: finalProfileGroups,
	} = priceProfile;

	const trackOnPersonChange = ({ paxType, paxCount }: any) => {
		const { tourIds } = pricing;

		trackEvent({
			eventName: 'Experience Pax Updated',
			Ranking: tourIds.indexOf(Number(tourId)) + 1,
			[ANALYTICS_PROPERTIES.NO_OF_TOURS]: tourIds?.length,
			[ANALYTICS_PROPERTIES.TGID]: Number(id),
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
			[ANALYTICS_PROPERTIES.IS_GROUP]: null, // comob's currently dont have groups
			[ANALYTICS_PROPERTIES.PAX_TYPE]: paxType,
			[ANALYTICS_PROPERTIES.PAX_COUNT]: paxCount,
		});
	};

	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		const onPersonSelectionChange = (
			selectionMap: any,
			changeQuery: any,
		) => {
			changeTourPeople(
				{
					id,
					tourId,
					pricing,
					people: { selectionMap, groupSize: tourGroupSize },
				},
				changeQuery,
			);
		};

		return (
			<TourPersonSelection
				finalProfilePersons={finalProfilePersons}
				// @ts-expect-error TS(2769): No overload matches this call.
				tourGroupId={id}
				selectionMap={tourSelectionMap}
				currency={currency}
				inventory={inventory}
				pricing={pricing}
				onPersonSelectionChange={onPersonSelectionChange}
				trackOnPersonChange={trackOnPersonChange}
			/>
		);
	}

	const onGroupSelectionChange = (groupSize: any, changeQuery: any) =>
		changeTourPeople(
			{
				id,
				tourId,
				pricing,
				people: { selectionMap: tourSelectionMap, groupSize },
			},
			changeQuery,
		);

	return (
		<TourGroupSelection
			finalProfileGroups={finalProfileGroups}
			paxValidation={paxValidation}
			groupSize={tourGroupSize}
			onGroupSizeChange={onGroupSelectionChange}
			currency={currency}
		/>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	pricing: getPricing(state, ownProps.id),
	product: getProduct(state, ownProps.id),
	selectedTourDate: getSelectedTourDate(state, ownProps.id, ownProps.tourId),
	selectedTourTime: getSelectedTourTime(state, ownProps.id, ownProps.tourId),
	tourSelectionMap: getTourSelectionMap(state, ownProps.id, ownProps.tourId),
	tourGroupSize: getTourGroupSize(state, ownProps.id, ownProps.tourId),
});

const mapDispatchToProps = {
	changeTourPeople: setTourPeople,
};

const TourPeopleSectionWrapper = connect(
	mapStateToProps,
	mapDispatchToProps,
)(TourPeopleSection);

export default TourPeopleSectionWrapper;
