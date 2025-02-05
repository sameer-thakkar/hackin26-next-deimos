import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { trackEvent } from 'Utils/analytics';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import {
	getCurrentLanguageCode,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import {
	setAirportTransfersBookingQuoteId,
	setBookingSlot,
	setBookingTime,
} from 'Actions/booking';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';

export const usePushToCheckout = ({
	quoteId,
	index,
}: {
	quoteId: string;
	index: number;
}) => {
	const router = useRouter();

	const productId = router.query.id;

	const couponCode = router.query.couponCode;

	const languageCode = useSelector<RootStateOrAny, string>(state =>
		getCurrentLanguageCode(state),
	);

	const { variantId, tourId } = useSelector((state: RootStateOrAny) => {
		const variant = getProduct(state, productId)?.variants[0];
		const variantId = variant?.id;
		const tourId = variant?.tours[0].id;

		return { variantId, tourId };
	});

	const pricing = useSelector((state: RootStateOrAny) =>
		getPricing(state, productId),
	);

	const dispatch = useDispatch();

	const pushToCheckout = () => {
		const pickupDate = router.query.pickupDate as string;
		const inventoryTime =
			pricing.inventoryMapByTourDate?.[tourId]?.[pickupDate]?.[0]
				?.startTime;

		dispatch(
			setBookingTime({
				id: productId as string,
				time: inventoryTime,
				defaultSelection: true,
			}),
		);

		dispatch(
			setBookingSlot({
				id: productId,
				tourId: tourId,
				time: inventoryTime,
				pricing,
			}),
		);

		dispatch(
			setAirportTransfersBookingQuoteId({
				id: productId,
				quoteId: quoteId,
			}),
		);

		trackEvent({
			eventName: 'Variant Card Clicked',
			'Tour ID': tourId,
			'Variant ID': variantId,
			Ranking: index + 1,
		});

		bookingFlowPush({
			id: productId,
			lang: languageCode,
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
			date: pickupDate,
			tourId,
			time: inventoryTime,
			variantId,
			couponCode,
			airportTransferQuoteId: quoteId,
		});
	};

	return pushToCheckout;
};
