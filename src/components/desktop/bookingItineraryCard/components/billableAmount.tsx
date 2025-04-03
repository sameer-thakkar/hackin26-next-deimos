import type { ReactElement } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import usePreviousProps from 'Hooks/usePreviousProps';
import { trackEvent } from 'Utils/analytics';
import { isExternalSeatmapProduct } from 'Utils/bookingFlowUtils';
import { getBreakupRequest } from 'Utils/bookingUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { formatPrice } from 'Utils/gen';
import { isReservationFlow } from 'Utils/reserveUtils';

import { triggerBreakupRequest } from 'Thunks/breakup';

import { useBookingState } from '../hooks/useBookingState';
import { useBreakupContext } from '../hooks/useBreakupContext';

export const BillableAmount = ({
	userCurrency,
	id,
	children,
	shouldTrack = true,
}: {
	userCurrency: string;
	id: any;
	children: (price: string) => ReactElement;
	shouldTrack?: boolean;
}) => {
	const [pricePayable, setPricePayable] = useState<string | null>(null);
	const state = useSelector((state: RootStateOrAny) => state);
	const bookingContext = useBookingState({ id });
	const previousBookingContext = usePreviousProps(bookingContext);
	const isExternalSeatmap = isExternalSeatmapProduct(bookingContext.product);
	const isBreakupInProgressRef = useRef<boolean>(false);
	const { currency, pricePayable: pricePayableInTourCurrency } =
		useBreakupContext({ id });

	const triggerBreakup = async () => {
		try {
			const breakupRequest = getBreakupRequest({
				id,
				bookings: state.bookings,
				productIdPricingMap: state.pricingStore.byProductId,
				isExternalSeatmap,
				breakup: bookingContext.breakup,
				insuranceConfigs: state.product?.insuranceConfigs,
			});
			if (!breakupRequest) return;
			isBreakupInProgressRef.current = true;

			const mutatedBreakupRequest = {
				...breakupRequest,
				clientCurrency: userCurrency,
			};

			const responseJson = await triggerBreakupRequest(
				mutatedBreakupRequest,
				state,
			);
			const priceCurrency = responseJson?.priceBreakup?.currency;
			const convertedPrice = responseJson?.priceBreakup?.pricePayable;
			const convertedPriceWithSurcharge =
				convertedPrice + convertedPrice * 0.01;

			setPricePayable(
				formatPrice(convertedPriceWithSurcharge, priceCurrency),
			);

			if (shouldTrack) {
				trackEvent({
					eventName: 'Home Currency Details Experiment',
					'Browsing Location Currency': userCurrency,
					'Tour Currency':
						bookingContext?.product?.city?.country?.currency?.code,
					'Current Currency': currency?.code,
					'Tour Price': pricePayableInTourCurrency,
					'Converted Price': convertedPrice,
					'Converted Price Markup': convertedPriceWithSurcharge,
				});
			}
		} catch (error) {
			sendCoralogixLog({
				title: 'Home-currency-breakup-API',
				severity: 'ERROR',
				metaData: {
					error,
				},
			});
		} finally {
			isBreakupInProgressRef.current = false;
		}
	};

	useDidUpdateEffect(() => {
		const { booking } = bookingContext;
		const { booking: prevBooking } = previousBookingContext;
		const { selectedDate, selectedTime, selectedTourId } = booking;

		const hasCustomerCountChanged =
			booking?.selectionMap !== prevBooking?.selectionMap ||
			booking?.groupSize !== prevBooking?.groupSize;

		const shallApplyPromoCode = booking?.promoObject?.shallApplyPromoCode;

		if (
			!isBreakupInProgressRef.current &&
			(bookingContext.user !== previousBookingContext.user ||
				hasCustomerCountChanged ||
				shallApplyPromoCode)
		) {
			if (
				isExternalSeatmapProduct(bookingContext?.product) ||
				isReservationFlow(bookingContext?.product)
			) {
				if (selectedDate && selectedTime && selectedTourId) {
					triggerBreakup();
				}
			} else {
				triggerBreakup();
			}
		}
	}, [bookingContext, previousBookingContext]);

	useEffect(() => {
		triggerBreakup();
	}, []);

	if (!pricePayable) {
		return null;
	}

	return <div>{children(pricePayable)}</div>;
};
