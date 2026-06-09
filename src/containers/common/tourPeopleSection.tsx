import { useEffect, useMemo } from 'react';

import TourGroupSelection from 'Components/common/groupSelection';
import TourPersonSelection from 'Components/common/tourPersonSelection';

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
	showOriginalPriceAsPrimary?: boolean;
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
	showOriginalPriceAsPrimary,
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

	const { priceProfile } = inventory;
	const {
		priceProfileType,
		persons: finalProfilePersons,
		groups: finalProfileGroups,
	} = priceProfile;

	const trackTourPeopleChange = ({
		// @ts-expect-error TS(7031): Binding element 'tourIds' implicitly has an 'any' ... Remove this comment to see the full error message
		tourIds,
		// @ts-expect-error TS(7031): Binding element 'tourId' implicitly has an 'any' t... Remove this comment to see the full error message
		tourId,
		// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
		id,
		// @ts-expect-error TS(7031): Binding element 'profileType' implicitly has an 'a... Remove this comment to see the full error message
		profileType,
		// @ts-expect-error TS(7031): Binding element 'selectionMap' implicitly has an '... Remove this comment to see the full error message
		selectionMap,
		// @ts-expect-error TS(7031): Binding element 'personType' implicitly has an 'an... Remove this comment to see the full error message
		personType,
	}) => {
		trackEvent({
			eventName: 'Experience Pax Updated',
			profileType,
			'Pax Type': personType,
			'Pax Count': selectionMap[personType],
			Ranking: tourIds.indexOf(Number(tourId)) + 1,
			'No of Tours': tourIds?.length,
			'Tour Group ID': id,
			'Tour ID': tourId,
			'Flow Type': getAnalyticsFlowType(product),
		});
	};

	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		const onPersonSelectionChange = (
			selectionMap: any,
			changeQuery: any,
			personType: any,
		) => {
			const { tourIds } = pricing;
			if (changeQuery)
				trackTourPeopleChange({
					tourId,
					tourIds,
					id,
					profileType: priceProfileType,
					selectionMap,
					personType,
				});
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
				showOriginalPriceAsPrimary={showOriginalPriceAsPrimary}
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
			groupSize={tourGroupSize}
			onGroupSizeChange={onGroupSelectionChange}
			currency={currency}
			tour={tour}
			paxAvailability={inventory?.paxAvailability}
			paxValidation={inventory?.paxValidation}
			showOriginalPriceAsPrimary={showOriginalPriceAsPrimary}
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
