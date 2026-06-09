import { useEffect } from 'react';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import usePreviousProps from 'Hooks/usePreviousProps';
import { isExternalSeatmapProduct, isSeatmap } from 'Utils/bookingFlowUtils';
import { getTourSelectionState } from 'Utils/bookingUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import { getBreakupFetchingStatus, getProduct } from 'Utils/stateUtils';
import { validateAllSelections } from 'Utils/validationUtils';

import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { setPromoCode } from 'Actions/booking';

export const usePromoContext = ({
	isCombo = false,
	shouldShowErrorToast = true,
	id,
	shouldSkipFetchBreakup = false,
}: {
	isCombo?: boolean;
	shouldShowErrorToast?: boolean;
	id: string;
	shouldSkipFetchBreakup?: boolean;
}) => {
	const bookingContext = useBookingState({ id });
	const previousBookingContext = usePreviousProps(bookingContext);
	const fetchingStatus = useAppSelector(state =>
		getBreakupFetchingStatus(state),
	);

	const product = useAppSelector(state =>
		getProduct(state, bookingContext.id),
	);

	const dispatch = useAppDispatch();

	const onSetPromoCode = (promoCode: any) =>
		dispatch(setPromoCode({ id: bookingContext.id, promoCode }));

	const onFetchBreakup = ({ id, booking, pricing }: any) => {
		dispatch(
			fetchBreakup({
				id,
				booking,
				pricing,
				shouldShowErrorToast,
				fetchBreakupForAllBookings: true,
			}),
		);
	};

	const onFetchSeatmapBreakup = ({ id, booking, pricing }: any) => {
		dispatch(
			fetchSeatmapBreakup({
				id,
				booking,
				pricing,
				shouldShowErrorToast,
			}),
		);
	};

	const hasTourDateChanged = (prevProps: any) => {
		const {
			pricing: { tourIds },
			booking,
		} = bookingContext;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.selectedTourDate !==
				getTourSelectionState(prevBooking, tourId)?.selectedTourDate,
		);
	};

	const hasTourTimeChanged = (prevProps: any) => {
		const {
			pricing: { tourIds },
			booking,
		} = bookingContext;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.selectedTourTime !==
				getTourSelectionState(prevBooking, tourId)?.selectedTourTime,
		);
	};

	const haveTourPeoplePaxChanged = (prevProps: any) => {
		const {
			pricing: { tourIds },
			booking,
		} = bookingContext;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.['tourSelectionMap'] !==
				getTourSelectionState(prevBooking, tourId)?.[
					'tourSelectionMap'
				],
		);
	};

	const haveTourGroupPaxChanged = (prevProps: any) => {
		const {
			pricing: { tourIds },
			booking,
		} = bookingContext;
		const { booking: prevBooking } = prevProps;

		return tourIds.some(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.tourGroupSize !==
				getTourSelectionState(prevBooking, tourId)?.tourGroupSize,
		);
	};

	const haveComboSelectionsChanged = (prevProps: any) => {
		if (!isCombo) return false;

		return (
			hasTourDateChanged(prevProps) ||
			hasTourTimeChanged(prevProps) ||
			haveTourPeoplePaxChanged(prevProps) ||
			haveTourGroupPaxChanged(prevProps)
		);
	};

	const triggerFetchBreakup = () => {
		const { booking, pricing } = bookingContext;
		const { id } = booking;
		const isSeatmapProduct = isSeatmap(pricing);

		if (shouldSkipFetchBreakup) return;

		if (isSeatmapProduct) {
			onFetchSeatmapBreakup({
				id,
				booking,
				pricing,
			});
		} else {
			onFetchBreakup({
				id,
				booking,
				pricing,
			});
		}
	};

	useEffect(() => {
		const { booking } = bookingContext;
		const { booking: prevBooking } = previousBookingContext;
		const { selectedDate, selectedTime, selectedTourId } = booking;

		const hasCustomerCountChanged =
			booking?.selectionMap !== prevBooking?.selectionMap ||
			booking?.groupSize !== prevBooking?.groupSize;

		const shallApplyPromoCode = booking?.promoObject?.shallApplyPromoCode;

		if (
			bookingContext.user !== previousBookingContext.user ||
			hasCustomerCountChanged ||
			shallApplyPromoCode ||
			haveComboSelectionsChanged(previousBookingContext)
		) {
			if (
				isExternalSeatmapProduct(product) ||
				isReservationFlow(product)
			) {
				if (selectedDate && selectedTime && selectedTourId) {
					triggerFetchBreakup();
				}
			} else {
				triggerFetchBreakup();
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [bookingContext, previousBookingContext]);

	useEffect(() => {
		const areSelectionsValid = validateAllSelections({
			booking: bookingContext.booking,
			pricing: bookingContext.pricing,
		});
		if (
			!bookingContext?.breakup &&
			!fetchingStatus &&
			areSelectionsValid &&
			bookingContext?.booking?.selectionMap
		) {
			triggerFetchBreakup();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return {
		onSetPromoCode,
	};
};
