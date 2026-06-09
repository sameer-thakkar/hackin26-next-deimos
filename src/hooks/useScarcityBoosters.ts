import { useRouter } from 'next/router';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getAvailableInventory,
	getRemainingAvailabilityForPersonType,
} from 'Utils/pricingUtils';
import { getFirstAvailableTour } from 'Utils/productUtils';
import {
	getPriceFetchingStatus,
	getPricing,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import { AVAILABILITY_TYPE } from 'Constants/constants';

export const useScarcityBoosters = () => {
	const { query } = useRouter();
	const { id } = query;

	const {
		selectedDate,
		selectedTime,

		pricing,
		selectedTourId,
		isPriceFetchInProgress,
	} = useAppSelector(state => {
		const pricing = getPricing(state, id);
		const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
		const selectedDate = getSelectedDate(state, String(id));
		const selectedVariantId = getSelectedVariantId(state, id);
		const selectedTourId = getSelectedTourId(state, id);
		const selectedTime = getSelectedTime(state, id);
		return {
			selectedDate,
			selectedTime,
			pricing,
			selectedVariantId,
			selectedTourId,
			isPriceFetchInProgress,
		};
	});

	const {
		showDateLevelLikelyToSellOutBooster,
		toursWithTopLevelLikelyToSellOut,
		toursWithTopLevelXTicketsLeft,
	} = returnScarcityBoostersConfig({ pricing, selectedDate });

	const shouldShowTimeslotLevelLikelyToSelloutBooster = (inventory?: any) => {
		if (!inventory) return false;

		return (
			!toursWithTopLevelLikelyToSellOut.includes(
				selectedTourId?.toString(),
			) &&
			!showDateLevelLikelyToSellOutBooster &&
			inventory?.boosters?.likelyToSellout
		);
	};

	const currentTimeslotHasLikelyToSellOutBooster =
		doesCurrentTimeslotHaveLikelyToSellOutBooster({
			pricing,
			selectedDate,
			selectedTourId,
			selectedTime,
		});

	const currentTimeslotTicketsRemaining =
		doesCurrentTimeslotHaveTicketsRemainingBooster({
			pricing,
			selectedDate,
			selectedTourId,
			selectedTime,
		});

	return {
		showDateLevelLikelyToSellOutBooster:
			showDateLevelLikelyToSellOutBooster && !isPriceFetchInProgress,
		toursWithTopLevelLikelyToSellOut,
		toursWithTopLevelXTicketsLeft,
		shouldShowTimeslotLevelLikelyToSelloutBooster,
		shouldShowTimeslotLevelTicketsRemainingBooster,
		currentTimeslotHasLikelyToSellOutBooster,
		currentTimeslotTicketsRemaining,
	};
};

export const returnScarcityBoostersConfig = ({
	pricing,
	selectedDate,
}: {
	pricing: any;
	selectedDate?: string;
}) => {
	const { inventoryMap } = pricing ?? {};

	const inventoryForCurrentDate = inventoryMap?.[selectedDate ?? ''] ?? {};

	let allToursHaveAtleastOneLikelyToSellOutSlot = false;
	let toursWithTopLevelLikelyToSellOut: string[] = [];
	let toursWithTopLevelXTicketsLeft: Record<string, number> = {};

	if (inventoryForCurrentDate) {
		Object.keys(inventoryForCurrentDate).forEach(tourId => {
			if (inventoryForCurrentDate[tourId]?.length === 1) {
				const { shouldShowTicketsRemainingBooster, remaining } =
					shouldShowTimeslotLevelTicketsRemainingBooster({
						inventory: inventoryForCurrentDate[tourId]?.[0],
					});
				if (
					shouldShowTicketsRemainingBooster &&
					inventoryForCurrentDate[tourId].length >= 1
				) {
					toursWithTopLevelXTicketsLeft[tourId] = remaining;
				}
			}
		});

		// We show date level booster if all tours have atleast one likely to sell out slot
		allToursHaveAtleastOneLikelyToSellOutSlot = Object.keys(
			inventoryForCurrentDate,
		).every(tourId =>
			inventoryForCurrentDate[tourId].some(
				(timeslot: any) => timeslot?.boosters?.likelyToSellout,
			),
		);

		if (!allToursHaveAtleastOneLikelyToSellOutSlot) {
			// We show variant level booster only if each timeslot of a variant has likely to sell out
			Object.keys(inventoryForCurrentDate).forEach(tourId => {
				if (
					inventoryForCurrentDate[tourId].every(
						(timeslot: any) => timeslot?.boosters?.likelyToSellout,
					) &&
					inventoryForCurrentDate[tourId].length >= 1
				) {
					toursWithTopLevelLikelyToSellOut.push(tourId);
				}
			});
		}
	}

	const { tours, inventoryMapByTourDate } = pricing ?? {};
	const hasSingleVariant = tours?.length === 1;
	const firstTour = getFirstAvailableTour({
		pricing,
		selectedDate: selectedDate ?? '',
	});
	const defaultInventory = getAvailableInventory(
		{ date: selectedDate },
		pricing,
	);
	const hasSingleVariantSingleTimeSlot = hasSingleVariant
		? inventoryMapByTourDate?.[firstTour?.id]?.[selectedDate ?? '']
				?.length === 1
		: false;

	return {
		showDateLevelLikelyToSellOutBooster: pricing
			? allToursHaveAtleastOneLikelyToSellOutSlot &&
			  !(
					hasSingleVariantSingleTimeSlot &&
					defaultInventory?.boosters?.likelyToSellout
			  )
			: false,
		toursWithTopLevelLikelyToSellOut,
		toursWithTopLevelXTicketsLeft,
	};
};

export const doesCurrentTimeslotHaveLikelyToSellOutBooster = ({
	pricing,
	selectedDate,
	selectedTourId,
	selectedTime,
}: {
	pricing: any;
	selectedDate?: string;
	selectedTourId?: string;
	selectedTime?: string;
}) => {
	const { inventoryMap } = pricing ?? {};

	const inventoryForCurrentDate = inventoryMap?.[selectedDate ?? ''] ?? {};
	const inventoryForCurrentTour =
		inventoryForCurrentDate[selectedTourId ?? ''] ?? [];
	const inventory = inventoryForCurrentTour?.find(
		(slot: any) => slot?.startTime === selectedTime,
	);

	return inventory?.boosters?.likelyToSellout;
};

const shouldShowTimeslotLevelTicketsRemainingBooster = ({
	inventory,
}: {
	inventory: any;
}) => {
	const remaining = inventory?.paxAvailability?.reduce(
		(accSum: any, paxGroup: any) => paxGroup?.remaining + accSum,
		0,
	);
	const shouldShowTicketsRemainingBoosterForAnyIndividualPaxGroup =
		inventory?.paxAvailability?.some(
			(paxGroup: any) =>
				paxGroup?.availability === AVAILABILITY_TYPE.LIMITED &&
				paxGroup?.remaining < 10 &&
				paxGroup?.remaining > 0,
		);

	const availability = inventory?.paxAvailability?.[0]?.availability;

	return {
		shouldShowTicketsRemainingBooster:
			availability === AVAILABILITY_TYPE.LIMITED &&
			remaining < 10 &&
			remaining > 0,
		remaining,
		tourId: inventory?.tourId,
		shouldShowTicketsRemainingBoosterForAnyIndividualPaxGroup,
	};
};

export const doesCurrentTimeslotHaveTicketsRemainingBooster = ({
	pricing,
	selectedDate,
	selectedTourId,
	selectedTime,
}: {
	pricing: any;
	selectedDate?: string;
	selectedTourId?: string;
	selectedTime?: string;
}) => {
	const { inventoryMap } = pricing ?? {};

	const inventoryForCurrentDate = inventoryMap?.[selectedDate ?? ''] ?? {};
	const inventoryForCurrentTour =
		inventoryForCurrentDate[selectedTourId ?? ''] ?? [];
	let inventory = inventoryForCurrentTour?.find(
		(slot: any) => slot?.startTime === selectedTime,
	);

	if (inventoryForCurrentTour?.length === 1) {
		inventory = inventoryForCurrentTour[0];
	}

	return shouldShowTimeslotLevelTicketsRemainingBooster({ inventory });
};

export const getPaxLevelTicketsRemainingBooster = ({
	inventory,
	personType,
}: {
	inventory: any;
	personType: string | null;
}) => {
	const hasSharedInventory = inventory?.paxAvailability?.length <= 1;
	const availability = inventory?.paxAvailability?.[0]?.availability;

	const remaining = hasSharedInventory
		? inventory?.paxAvailability?.reduce(
				(accSum: any, paxGroup: any) => paxGroup?.remaining + accSum,
				0,
		  )
		: getRemainingAvailabilityForPersonType({
				paxAvailability: inventory?.paxAvailability,
				personType: personType!,
		  });

	return {
		shouldShowTicketsRemainingBooster:
			availability === AVAILABILITY_TYPE.LIMITED &&
			remaining < 10 &&
			remaining > 0,
		remaining,
		hasSharedInventory,
	};
};

export const shouldTriggerScarcityBoosterExperiment = ({
	pricing,
	selectedDate,
	accountForIndividualPaxInventory = false,
}: {
	pricing: any;
	selectedDate?: string;
	accountForIndividualPaxInventory?: boolean;
}) => {
	const { inventoryMap } = pricing ?? {};

	const inventoryForCurrentDate = inventoryMap?.[selectedDate ?? ''] ?? {};

	if (inventoryForCurrentDate) {
		const anySlotHasTicketsRemaining = Object.keys(
			inventoryForCurrentDate,
		).some(tourId => {
			const hasBooster = inventoryForCurrentDate[tourId]?.some(
				(inventory: any) => {
					const {
						shouldShowTicketsRemainingBooster,
						shouldShowTicketsRemainingBoosterForAnyIndividualPaxGroup,
					} =
						shouldShowTimeslotLevelTicketsRemainingBooster({
							inventory,
						}) ?? {};

					return (
						shouldShowTicketsRemainingBooster ||
						(accountForIndividualPaxInventory &&
							shouldShowTicketsRemainingBoosterForAnyIndividualPaxGroup)
					);
				},
			);

			return hasBooster;
		});

		// We show date level booster if all tours have atleast one likely to sell out slot
		const anySlotHasLikelyToSellOut = Object.keys(
			inventoryForCurrentDate,
		).some(tourId =>
			inventoryForCurrentDate[tourId].some(
				(timeslot: any) => timeslot?.boosters?.likelyToSellout,
			),
		);

		return anySlotHasTicketsRemaining || anySlotHasLikelyToSellOut;
	}

	return false;
};
