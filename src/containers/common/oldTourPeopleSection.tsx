import { useEffect, useMemo } from 'react';

import TourGroupSelection from 'Components/common/groupSelection';
import TourPersonSelection from 'Components/common/oldTourPersonSelection';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getPeopleSelectionsFromProduct, getTour } from 'Utils/pricingUtils';
import {
	getPricing,
	getProduct,
	getSelectedTourDate,
	getSelectedTourTime,
	getTourGroupSize,
	getTourSelectionMap,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setTourPeople } from 'Actions/booking';
import { getAllPaxTypes } from 'Reducers/paxStore';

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
	const intl = useIntlAdapter();
	const { inventoryMapByTourDate } = pricing;
	const tour = getTour(pricing, tourId);
	// @ts-expect-error TS(2339): Property 'currency' does not exist on type 'String... Remove this comment to see the full error message
	const { currency } = product;
	const inventorySlots = inventoryMapByTourDate?.[tourId]?.[selectedTourDate];
	let inventory: any;
	if (selectedTourTime === FLEXIBLE_START_TIME) {
		inventory = inventorySlots?.[0];
	} else {
		inventory = inventorySlots?.find(
			(inv: any) => inv?.startTime === selectedTourTime,
		);
	}

	const paxTypes = useAppSelector(state => getAllPaxTypes(state));

	useEffect(() => {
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
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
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
				tourGroupId={id}
				selectionMap={tourSelectionMap}
				currency={currency}
				inventory={inventory}
				pricing={pricing}
				onPersonSelectionChange={onPersonSelectionChange}
				trackOnPersonChange={trackOnPersonChange}
				paxTypes={paxTypes}
				intl={intl}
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
			tour={tour}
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

const TourPeopleSectionWrapper = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return (
		<TourPeopleSection {...ownProps} {...stateProps} {...dispatchProps} />
	);
};

export default TourPeopleSectionWrapper;
