import { useState } from 'react';
import type { ReactElement } from 'react-markdown/lib/react-markdown';

import { css } from '@headout/pixie/css';

import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import { trackEvent } from 'Utils/analytics';
import { isComboVariant } from 'Utils/bookingFlowUtils';

import { PAGE_TYPE } from 'Constants/constants';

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
}: {
	timer: ReactElement;
}) => {
	const { product, pricing, selectedVariantId, id, booking } =
		useBookingState();
	const { getBookingCardInfo } = useBookingCardCheckoutContext({
		id: product?.id,
	});

	const { priceAsString } = useBreakupContext();
	const { name, imageUrl } = getBookingCardInfo();
	const isCombo = isComboVariant(pricing, selectedVariantId);
	const [isOpen, setIsOpen] = useState(false);

	const openSwipeSheet = (position: string) => {
		trackEvent({
			eventName: 'Checkout Page CTA Clicked',
			'CTA Type': 'Expand Details',
			'Page Type': PAGE_TYPE.PAYMENT_RETRY,
		});
		trackEvent({
			eventName: 'Swipesheet Viewed',
			'Swipesheet Type': 'Order Details',
			Position: position,
			'Page Type': PAGE_TYPE.PAYMENT_RETRY,
		});

		setIsOpen(true);
	};

	const closeSwipeSheet = (position: string) => {
		trackEvent({
			eventName: 'Swipesheet Closed',
			'Swipesheet Type': 'Order Details',
			Position: position,
			'Page Type': PAGE_TYPE.PAYMENT_RETRY,
		});

		setIsOpen(false);
	};

	return (
		<div className={wrapper}>
			{timer}
			<ItineraryDetails
				id={id}
				tourName={name}
				isCombo={isCombo}
				priceAsString={priceAsString}
				isSwipeSheetOpen={isOpen}
				openDetailsSwipeSheet={openSwipeSheet}
				isReserveNowPayLaterSelected={
					booking?.isReserveNowPayLaterSelected
				}
				isRetryPage
			/>
			<ItinerarySwipeSheet
				isOpen={isOpen}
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
