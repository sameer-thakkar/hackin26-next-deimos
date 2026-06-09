import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/router';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getTourSelectionState } from 'Utils/bookingUtils';
import { getAvailableInventory } from 'Utils/pricingUtils';
import { getBooking, getPricing } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { AVAILABILITY_TYPE } from 'Constants/constants';

export const useComboUrgencyBanner = ({ tourId }: { tourId: string }) => {
	const intl = useIntlAdapter();
	const {
		query: { id },
	} = useRouter();

	const { booking, pricing } = useAppSelector(state => ({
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
			return intl.t('CVRB.SELL_OUT_SOON');
		}

		if (remainingTickets > 1) {
			return intl.formatMessage('VPVI_TICKETS_LEFT', remainingTickets);
		}

		return intl.t('VPVI_TICKET_LEFT');
	}, [intl, remainingTickets]);

	return {
		showUrgencyBanner: availability === AVAILABILITY_TYPE.LIMITED,
		remainingTickets,
		renderRemainingTicketsBanner,
	};
};
