import type { ReactElement } from 'react-markdown/lib/react-markdown';

import { css } from '@headout/pixie/css';

import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import { isComboVariant } from 'Utils/bookingFlowUtils';

import { ItineraryDetails } from '../compactBookingItineraryCard/components/itineraryDetails';
import { ItinerarySwipeSheet } from '../compactBookingItineraryCard/components/swipesheet';

const wrapper = css({
	paddingTop: 'space.8',
	paddingBottom: 'space.16',
	paddingLeft: 'space.16',
	paddingRight: 'space.16',
	borderBottom: `6px solid #f8f8f8`,
});

export const ItineraryDetailWithTimer = ({
	timer,
	openSwipeSheet,
	closeSwipeSheet,
	isPaymentDetailsSwipeSheetOpen,
}: {
	timer: ReactElement;
	openSwipeSheet: (position: string) => void;
	closeSwipeSheet: (position: string) => void;
	isPaymentDetailsSwipeSheetOpen: boolean;
}) => {
	const { product, pricing, selectedVariantId, id, booking } =
		useBookingState();
	const { getBookingCardInfo } = useBookingCardCheckoutContext({
		id: product?.id,
	});

	const { priceAsString } = useBreakupContext();
	const { name, imageUrl } = getBookingCardInfo();
	const isCombo = isComboVariant(pricing, selectedVariantId);

	return (
		<div className={wrapper}>
			{timer}
			<ItineraryDetails
				id={id}
				tourName={name}
				isCombo={isCombo}
				priceAsString={priceAsString}
				isSwipeSheetOpen={isPaymentDetailsSwipeSheetOpen}
				openDetailsSwipeSheet={openSwipeSheet}
				isReserveNowPayLaterSelected={
					booking?.isReserveNowPayLaterSelected
				}
				isRetryPage
			/>
			<ItinerarySwipeSheet
				isOpen={isPaymentDetailsSwipeSheetOpen}
				id={id}
				imageUrl={imageUrl}
				tourName={name}
				isCombo={isCombo}
				closeSwipeSheet={closeSwipeSheet}
				isReserveNowPayLaterSelected={
					booking?.isReserveNowPayLaterSelected
				}
				isRetryPage
			/>
		</div>
	);
};
