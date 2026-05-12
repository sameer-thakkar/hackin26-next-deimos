import { useDispatch, useSelector } from 'react-redux';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import usePriorityFilter from 'Hooks/usePriorityFilter';
import {
	getAdditionalProperty,
	getEntradasTicketDescription,
	getSeatMapTicketDescription,
	isExternalSeatmapProduct,
	mapBroadwayInboundSectionName,
	mapBroadwayInboundSectionToDisplayName,
} from 'Utils/bookingFlowUtils';
import {
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	isBroadwayShow,
} from 'Utils/bookingUtils';
import {
	getCartCheckoutDiscount,
	getDiscount,
	getInventoryDiscount,
} from 'Utils/breakupUtils';
import { getTicketValidityByTourId } from 'Utils/checkoutMetadata';
import { formatPrice } from 'Utils/currencyUtils';
import { getCurrentDateInTimezone } from 'Utils/dateUtils';
import { getTour } from 'Utils/pricingUtils';
import { getFormattedValidUntilDate } from 'Utils/productUtils';
import { read } from 'Utils/sessionStoreUtil';
import { getProductFeatureFlags } from 'Utils/stateUtils';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { setBookingTourId, setBookingVariantId } from 'Actions/booking';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	RESERVATION_SESSION_STORAGE_KEY,
} from 'Constants/constants';

export const useBookingCardCheckoutContext = (props: {
	seatNumbers?: string[];
	id: string;
}) => {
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
	}: any = useBookingState({ id: props.id });
	const { seatNumbers } = props;
	const { flowType } = product ?? {};
	const dispatch = useDispatch();

	const { priorityFilterType } = usePriorityFilter({
		id,
	});
	const intl = useIntlAdapter();

	const onFetchBreakup = dispatch(fetchBreakup);
	const onFetchSeatmapBreakup = dispatch(fetchSeatmapBreakup);
	const changeTourId = dispatch(setBookingTourId);
	const changeVariantId = dispatch(setBookingVariantId);

	const { addOnEnabled, crossSellEnabled } = useSelector(state =>
		getProductFeatureFlags(state, id),
	);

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

	const getTicketDescription = (isCheckoutRevampExperiment = false) => {
		if (isExternalSeatmapProduct(product)) {
			return getEntradasTicketDescription(booking, intl);
		}

		if (flowType === BOOKING_FLOW_TYPE.SEATMAP) {
			return getSeatMapTicketDescription(booking);
		}

		if (seatNumbers && seatNumbers.length > 0) {
			if (isCheckoutRevampExperiment) {
				const savedSessions = JSON.parse(
					read(RESERVATION_SESSION_STORAGE_KEY),
				);
				const seatsObject =
					savedSessions?.[id]?.[booking?.selectedVariantId]?.seats;
				const sectionName = mapBroadwayInboundSectionToDisplayName(
					mapBroadwayInboundSectionName(seatsObject?.[0].section),
				);

				return [[`${sectionName}:`, seatNumbers.join(', ')]];
			}

			return seatNumbers.join(', ');
		}

		return getTicketDescriptionfromBookingUtils(booking, pricing);
	};

	const getBookingCardInfo = (isCheckoutRevampExperiment = false) => {
		const { name } = product ?? {};
		const imageUrl =
			product && product?.imageUploads && product?.imageUploads?.[0]
				? product?.imageUploads?.[0]?.url
				: null;

		const ticketDescription = getTicketDescription(
			isCheckoutRevampExperiment,
		);

		const tourFilters = priorityFilterType
			? getAdditionalProperty(
					getTour(pricing, booking.selectedTourId),
					priorityFilterType,
			  )
			: [];

		return { name, imageUrl, ticketDescription, tourFilters };
	};

	const getPriceSaved = () => {
		const inventoryDiscount = getInventoryDiscount(breakup) ?? 0;
		const discount = getDiscount(breakup) ?? 0;
		const cartDiscount = getCartCheckoutDiscount(breakup) ?? 0;

		return inventoryDiscount + discount + cartDiscount;
	};

	const getStage = ({
		stageForDateSelect = false,
		isMobile,
	}: {
		stageForDateSelect?: boolean;
		isMobile: boolean;
	}) => {
		if (flowType === BOOKING_FLOW_TYPE.SEATMAP) {
			return stageForDateSelect
				? BOOKING_FLOW_STAGE.SEATMAP_SELECT
				: BOOKING_FLOW_STAGE.SEATMAP_VARIANT;
		}

		if (flowType === BOOKING_FLOW_TYPE.SVG) {
			return isBroadwayShow(product?.id)
				? BOOKING_FLOW_STAGE.SELECT
				: isMobile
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
		isAddOnFlow: Boolean(addOnEnabled),
		isCrossSellFlow: Boolean(crossSellEnabled),
		onFetchBreakup,
		onFetchSeatmapBreakup,
		changeTourId,
		changeVariantId,
		getBookingCardInfo,
		getStage,
		getTicketValidityForOpenDated,
	};
};
