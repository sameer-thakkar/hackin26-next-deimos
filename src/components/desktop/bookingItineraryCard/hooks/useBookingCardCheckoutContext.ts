import { useDispatch } from 'react-redux';

import {
	getEntradasTicketDescription,
	getSeatMapTicketDescription,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
import {
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	isBroadwayShow,
} from 'Utils/bookingUtils';
import { getDiscount, getInventoryDiscount } from 'Utils/breakupUtils';
import { getTicketValidityByTourId } from 'Utils/checkoutMetadata';
import { getCurrentDateInTimezone } from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import { getFormattedValidUntilDate } from 'Utils/productUtils';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { setBookingTourId, setBookingVariantId } from 'Actions/booking';

import { BOOKING_FLOW_STAGE, BOOKING_FLOW_TYPE } from 'Constants/constants';

import { useBookingContext } from './BookingStateContext';

export const useBookingCardCheckoutContext = (
	props: { seatNumbers?: string[] } = {},
) => {
	const {
		id,
		lang,
		product,
		pricing,
		booking,
		user,
		breakup,
		fetchingStatus,
		selectedDate,
		selectedTime,
		host,
		showCashbackInfo,
		checkoutMetadata,
		experienceTimeZone,
		isOpenDated,
		currency,
	}: any = useBookingContext();
	const { seatNumbers } = props;
	const { flowType } = product;
	const dispatch = useDispatch();

	const onFetchBreakup = dispatch(fetchBreakup);
	const onFetchSeatmapBreakup = dispatch(fetchSeatmapBreakup);
	const changeTourId = dispatch(setBookingTourId);
	const changeVariantId = dispatch(setBookingVariantId);

	const getTicketValidityForOpenDated = () => {
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: booking.selectedTourId,
		});

		return getFormattedValidUntilDate({
			ticketValidity,
			creationDateTime: getCurrentDateInTimezone(experienceTimeZone),
		});
	};

	const getTicketDescription = (
		product: any,
		booking: any,
		flowType: string,
		seatNumbers: string[] | undefined,
		pricing: any,
	) => {
		if (isExternalSeatmapProduct(product)) {
			return getEntradasTicketDescription(booking);
		}

		if (flowType === BOOKING_FLOW_TYPE.SEATMAP) {
			return getSeatMapTicketDescription(booking);
		}

		if (seatNumbers && seatNumbers.length > 0) {
			return seatNumbers.join(', ');
		}

		return getTicketDescriptionfromBookingUtils(booking, pricing);
	};

	const getBookingCardInfo = () => {
		const { name } = product;
		const imageUrl =
			product && product?.imageUploads && product?.imageUploads?.[0]
				? product?.imageUploads?.[0]?.url
				: null;

		let ticketDescription;
		if (isExternalSeatmapProduct(product)) {
			ticketDescription = getEntradasTicketDescription(booking);
		} else {
			ticketDescription =
				flowType === BOOKING_FLOW_TYPE.SEATMAP
					? getSeatMapTicketDescription(booking)
					: seatNumbers && seatNumbers.length > 0
					? seatNumbers.join(', ')
					: getTicketDescriptionfromBookingUtils(booking, pricing);
		}
		return { name, imageUrl, ticketDescription };
	};

	const getPriceSaved = () => {
		const inventoryDiscount = getInventoryDiscount(breakup) ?? 0;
		const discount = getDiscount(breakup) ?? 0;

		return inventoryDiscount + discount;
	};

	const getStage = (stageForDateSelect = false) => {
		if (flowType === BOOKING_FLOW_TYPE.SEATMAP) {
			return stageForDateSelect
				? BOOKING_FLOW_STAGE.SEATMAP_SELECT
				: BOOKING_FLOW_STAGE.SEATMAP_VARIANT;
		}

		if (flowType === BOOKING_FLOW_TYPE.SVG) {
			return isBroadwayShow(product?.id)
				? BOOKING_FLOW_STAGE.SELECT
				: stageForDateSelect
				? BOOKING_FLOW_STAGE.SVG_SELECT
				: BOOKING_FLOW_STAGE.SVG_VARIANT;
		}

		return BOOKING_FLOW_STAGE.SELECT;
	};

	const priceSaved = getPriceSaved();
	const priceSavedAsString = priceSaved
		? formatPrice(priceSaved, currency)
		: null;

	return {
		id,
		lang,
		product,
		pricing,
		booking,
		user,
		breakup,
		fetchingStatus,
		selectedDate,
		selectedTime,
		host,
		showCashbackInfo,
		checkoutMetadata,
		experienceTimeZone,
		isOpenDated,
		currency,
		priceSaved,
		priceSavedAsString,
		onFetchBreakup,
		onFetchSeatmapBreakup,
		changeTourId,
		changeVariantId,
		getBookingCardInfo,
		getStage,
		getTicketValidityForOpenDated,
	};
};
