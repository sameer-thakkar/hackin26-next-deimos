import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { getTourSelectionState } from 'Utils/bookingUtils';
import { getAvailableInventory } from 'Utils/pricingUtils';
import { getBooking, getPricing } from 'Utils/stateUtils';

import { AVAILABILITY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const useComboUrgencyBanner = ({ tourId }: { tourId: string }) => {
	const {
		query: { id },
	} = useRouter();

	const { booking, pricing } = useSelector(state => ({
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
	}));

	const { selectedTourDate, selectedTourTime } =
		getTourSelectionState(booking, tourId) ?? {};

	const selectedInventory = getAvailableInventory(
		{
			date: selectedTourDate,
			time: selectedTourTime,
			tourId: Number(tourId),
		},
		pricing,
	);

	const { availability } = selectedInventory?.paxAvailability?.[0] || {};

	const remainingTickets = useMemo(
		() =>
			selectedInventory?.paxAvailability?.reduce(
				(acc: number, paxGroup: any) => paxGroup?.remaining + acc,
				0,
			),
		[selectedInventory],
	);

	const renderRemainingTicketsBanner = useCallback((): string => {
		if (remainingTickets > 20) {
			return strings.CVRB.SELL_OUT_SOON;
		}

		if (remainingTickets > 1) {
			return strings.formatString(
				strings.VPVI_TICKETS_LEFT,
				remainingTickets,
			);
		}

		return strings.VPVI_TICKET_LEFT;
	}, [remainingTickets]);

	return {
		showUrgencyBanner: availability === AVAILABILITY_TYPE.LIMITED,
		remainingTickets,
		renderRemainingTicketsBanner,
	};
};
