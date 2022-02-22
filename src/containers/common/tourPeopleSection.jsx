import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FLEXIBLE_START_TIME, PROFILE_TYPE } from 'Constants/constants';
import TourPersonSelection from 'Components/common/tourPersonSelection';
import {
	getMinMaxPax,
	getPeopleSelectionsFromProduct,
} from 'Utils/pricingUtils';
import {
	getPricing,
	getProduct,
	getSelectedTourDate,
	getSelectedTourTime,
	getTourGroupSize,
	getTourSelectionMap,
} from 'Utils/stateUtils';
import { setTourPeople } from 'Actions/booking';
import TourGroupSelection from 'Components/common/groupSelection';
import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';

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
}) => {
	const { inventoryMapByTourDate, priceProfileMap } = pricing;
	const { currency } = product;
	const inventorySlots = inventoryMapByTourDate?.[tourId]?.[selectedTourDate];
	let inventory;
	if (selectedTourTime === FLEXIBLE_START_TIME) {
		inventory = inventorySlots?.[0];
	} else {
		inventory = inventorySlots?.find(
			inv => inv?.startTime === selectedTourTime,
		);
	}

	React.useEffect(() => {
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

	const {
		finalPriceProfile: priceProfile,
		originalPriceProfileId,
	} = inventory;
	const {
		type: profileType,
		persons: finalProfilePersons,
		groups: finalProfileGroups,
	} = priceProfile;
	const { maxPax: maxNumber, minPax: minNumber } = getMinMaxPax(
		inventory,
		pricing,
	);

	const trackTourPeopleChange = ({
		tourIds,
		tourId,
		id,
		profileType,
		selectionMap,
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
			'Flow Type': getAnalyticsFlowType(pricing),
		});
	};

	if (profileType === PROFILE_TYPE.PER_PERSON) {
		const originalProfilePersons =
			priceProfileMap?.[String(originalPriceProfileId)]?.persons;
		const onPersonSelectionChange = (
			selectionMap,
			changeQuery,
			personType,
		) => {
			const { tourIds } = pricing;
			if (changeQuery)
				trackTourPeopleChange({
					tourId,
					tourIds,
					id,
					profileType,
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
				originalProfilePersons={originalProfilePersons}
				selectionMap={tourSelectionMap}
				minNumber={minNumber}
				maxNumber={maxNumber}
				currency={currency}
				inventory={inventory}
				pricing={pricing}
				onPersonSelectionChange={onPersonSelectionChange}
			/>
		);
	}

	const originalProfileGroups =
		priceProfileMap?.[String(originalPriceProfileId)]?.groups;
	const onGroupSelectionChange = (groupSize, changeQuery) =>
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
			originalProfileGroups={originalProfileGroups}
			groupSize={tourGroupSize}
			maxNumber={maxNumber}
			minNumber={minNumber}
			onGroupSizeChange={onGroupSelectionChange}
			currency={currency}
		/>
	);
};

TourPeopleSection.propTypes = {
	id: PropTypes.string.isRequired,
	tourId: PropTypes.number.isRequired,
	pricing: PropTypes.object.isRequired,
	product: PropTypes.string.isRequired,
	selectedTourDate: PropTypes.string.isRequired,
	selectedTourTime: PropTypes.string.isRequired,
	tourSelectionMap: PropTypes.object.isRequired,
	tourGroupSize: PropTypes.number.isRequired,
	changeTourPeople: PropTypes.func.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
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
