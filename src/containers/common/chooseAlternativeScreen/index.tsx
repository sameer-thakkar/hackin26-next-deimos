import React, { useCallback, useEffect, useMemo, useState } from 'react';
// eslint-disable-next-line import/no-named-as-default
import Router, { withRouter } from 'next/router';
import { getCurrentCityTimeZone } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box, Button, Text } from '@headout/eevee';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	getFirstAvailableTimeInTourDate,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import { getTourSelectionState } from 'Utils/bookingUtils';
import { isPastDate } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import HelmetUtilities from 'Utils/helmetUtils';
import { getDateWeekRange } from 'Utils/pricingUtils';
import {
	getBooking,
	getCalendarInventories,
	getItineraryProductId,
	getPriceFetchingStatus,
	getPricing,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	confirmAlternateSlot,
	fetchItineraryDetails,
	rescheduleBooking,
} from 'Thunks/itinerary';
import { fetchPricingForRange } from 'Thunks/pricing';
import { setBookingDate, setBookingTime } from 'Actions/booking';
import { removeDateFromInventory } from 'Actions/calendar';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE, ORDER_STATUS_TYPES } from 'Constants/constants';

import { BNPLChargeInfo } from './components/BNPLChargeInfo';
import { ComboPageRescheduleSelection } from './components/ComboPageRescheduleSelection';
import { NonComboPageRescheduleSelection } from './components/NonComboPageRescheduleSelection';
import {
	buttonStyles,
	PageWrapper,
	RescheduleCTAContainer,
	styles,
} from './styles';
import { findTourEntry, trackConfirmReschedule } from './utils';

const ChooseAlternativePage = ({
	id,
	booking,
	pricing,
	inventoryData,
	params,
	fetchItineraryDetails,
	confirmAlternateSlot,
	rescheduleBooking,
	isPriceFetchInProgress,
	helmetFunctions,
}: any) => {
	const intl = useIntlAdapter();
	const {
		lang,
		piid,
		bookingId,
		token,
		isRescheduleFlow = 'false',
		email,
		secureBookingId,
	} = params;
	const [isPageReady, togglePageState] = useState(false);
	const [slotConfirmed, toggleConfirmationState] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const dispatch = useAppDispatch();
	const timeZone = useZStore(getCurrentCityTimeZone);

	const isBnplBooking = !!booking?.itineraryDetails?.bnpl;

	const {
		sortedInventoryDatesByTour,
		inventoryMapByTourDate,
		comboSelections,
		tourId,
		tourFullName,
		originalDate,
		originalTime,
		isCombo,
	}: any = useMemo(() => {
		if (!pricing || !booking) return {};

		const { sortedInventoryDatesByTour, inventoryMapByTourDate } = pricing;
		const { comboSelections, itineraryDetails } = booking;
		const { bookings } = itineraryDetails;
		const {
			inventoryLocalDate: originalDate,
			inventoryLocalTime: originalTime,
			tourId,
			tourFullName,
		} = (bookings || []).find(
			({ id }: { id: string | number }) =>
				Number(id) === Number(bookingId),
		);
		const isCombo = bookings?.length > 1;

		return {
			sortedInventoryDatesByTour,
			inventoryMapByTourDate,
			comboSelections,
			tourId,
			tourFullName,
			originalDate,
			originalTime,
			isCombo,
		};
	}, [pricing, booking, bookingId]);

	useEffect(() => {
		fetchItineraryDetails({
			lang,
			piid,
			callback: () => togglePageState(true),
			bookingId,
		});
	}, [bookingId, fetchItineraryDetails, lang, piid]);

	useEffect(() => {
		if (!bookingId || !piid || !token) {
			notify.show({
				text: intl.t('CHOOSE_ALTERNATIVE.INVALID_LINK'),
				type: 'error',
				timeout: 16000,
			});
		}
	}, [bookingId, intl, piid, token]);

	const redirectToConfirmationPage = useCallback(
		() =>
			bookingFlowPush({
				stage: BOOKING_FLOW_STAGE.CONFIRMATION,
				key: piid,
			}),
		[piid],
	);

	const redirectToBookingDetails = useCallback(() => {
		const bookingDetailsUrl = `/manage-booking?bookingId=${bookingId}&emailId=${email}&secureBookingId=${secureBookingId}`;

		// Router push is not loading the header for some reason. Hence using window.location. Router push is a fallback here
		if (typeof window !== 'undefined') {
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type '(string |... Remove this comment to see the full error message
			window.location = bookingDetailsUrl;
		} else {
			Router.push(bookingDetailsUrl);
		}
	}, [bookingId, email]);

	useEffect(() => {
		if (!pricing || !booking) return;

		const {
			inventoryMapByDate,
			tourIds,
			inventoryMapByTourDate,
			sortedInventoryDates,
		} = pricing || {};
		let { selectedDate, selectedVariantId: variantId } = booking || {};
		let isInventoryDataAvailable = inventoryMapByDate?.[selectedDate];
		const isCombo = isComboVariant(pricing, variantId);

		if (isCombo) {
			tourIds.forEach((tourId: any) => {
				const selectionState = getTourSelectionState(booking, tourId);
				const { selectedTourDate } = selectionState || {};

				// early return, date Selection for next tour in combo hasnt happened yet.
				if (!selectedTourDate) return;

				const isInventoryAvailable =
					inventoryMapByTourDate?.[tourId]?.[selectedTourDate];

				if (!isInventoryAvailable) {
					isInventoryDataAvailable = false;
					selectedDate = selectedTourDate;
				}
			});
		}

		if (selectedDate && !isInventoryDataAvailable) {
			if (isPastDate(selectedDate, timeZone || '')) {
				const { sortedInventoryDates } = inventoryData;
				selectedDate = sortedInventoryDates[0];
			}
			const dateRange = getDateWeekRange({
				selectedDate,
				sortedInventoryDates,
			});
			dispatch(
				fetchPricingForRange({
					productId: id,
					variantId,
					lang: lang,
					selectedDate,
					...dateRange,
				}),
			);
		}
	}, [booking, dispatch, id, inventoryData, lang, pricing, timeZone]);

	useEffect(() => {
		if (isPageReady && bookingId && booking) {
			const {
				itineraryDetails: { bookings },
			} = booking;
			const { status } = bookings.find(
				({ id }: any) => Number(id) === Number(bookingId),
			);
			if (
				(status === ORDER_STATUS_TYPES.COMPLETED ||
					status === ORDER_STATUS_TYPES.CANCELLED) &&
				!JSON.parse(isRescheduleFlow)
			) {
				redirectToConfirmationPage();
			}
		}
	}, [
		booking,
		bookingId,
		isPageReady,
		isRescheduleFlow,
		redirectToConfirmationPage,
	]);

	useEffect(() => {
		if (isPageReady && bookingId) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.RESCHEDULE_PAGE.PAGE_VIEWED,
				'Is BNPL Booking': isBnplBooking,
				'Booking ID': bookingId,
			});
		}
	}, [isBnplBooking, isPageReady, bookingId]);

	const { date, time, formattedDateAndTime } = useMemo(() => {
		if (!booking) return {};

		let date, time;
		if (isCombo) {
			const [_tourId, tourSelections] = findTourEntry(
				comboSelections,
				bookingId,
			);
			if (tourSelections) {
				const { selectedTourDate, selectedTourTime }: any =
					tourSelections;
				date = selectedTourDate;
				time = selectedTourTime;
			}
		} else {
			const { selectedDate, selectedTime } = booking;
			date = selectedDate;
			time = selectedTime;
		}
		const formattedDateAndTime = dayjs(`${date} ${time}`).format(
			'MMMM D, h:mma',
		);

		return { date, time, formattedDateAndTime };
	}, [booking, isCombo, comboSelections, bookingId]);

	const handleClick = useCallback(() => {
		if (slotConfirmed) return;

		let scopedTime = time;

		try {
			trackConfirmReschedule({
				pricing,
				scopedTime,
				originalDate,
				originalTime,
				date,
				selectedDate: booking?.selectedDate,
				selectedTourId: booking?.selectedTourId,
				originalPrice: booking?.itineraryDetails?.bnpl?.amount?.value,
				originalCurrency:
					booking?.itineraryDetails?.bnpl?.amount?.currencyCode,
			});
		} catch (error) {
			// do nothing
		}

		if (date === originalDate && time === originalTime) {
			notify.show({
				text: intl.t('CHOOSE_ALTERNATIVE.PLEASE_SELECT_VALID_SLOT'),
				type: 'error',
				timeout: 4000,
			});
			return;
		}

		scopedTime = getFirstAvailableTimeInTourDate(
			pricing,
			tourId,
			date,
			scopedTime,
		);

		const successCallback = () => {
			setIsLoading(false);
			notify.show({
				text: intl.t('CHOOSE_ALTERNATIVE.SLOT_UPDATED_SUCCESS'),
				type: 'success',
				timeout: 8000,
			});

			trackEvent({
				eventName:
					ANALYTICS_EVENTS.RESCHEDULE_PAGE.SUCCESS_RESCHEDULING,
				'Booking ID': bookingId,
				Email: email,
				Date: date,
				Time: scopedTime,
				'Original Date': originalDate,
				'Original Time': originalTime,
			});

			setTimeout(redirectToBookingDetails, 3000);
		};

		const failureCallback = () => {
			setIsLoading(false);
			// First try to find next available time slot for the same date
			const currentDateInventory =
				inventoryMapByTourDate?.[tourId]?.[date] || [];
			const currentTimeIndex = currentDateInventory.findIndex(
				(slot: { startTime: string }) => slot.startTime === time,
			);

			// Remove the failed time slot from pricing inventory
			if (currentTimeIndex !== -1) {
				const updatedInventory = [...currentDateInventory];
				updatedInventory.splice(currentTimeIndex, 1);
				inventoryMapByTourDate[tourId][date] = updatedInventory;

				// Update the Redux store with the new inventory
				dispatch({
					type: 'UPDATE_INVENTORY',
					payload: {
						id,
						inventoryMapByTourDate: { ...inventoryMapByTourDate },
					},
				});
			}

			if (
				currentTimeIndex !== -1 &&
				currentTimeIndex < currentDateInventory.length - 1
			) {
				// There is a next time slot available for the same date
				const nextTimeSlot = currentDateInventory[currentTimeIndex + 1];

				if (!isCombo) {
					// Update the booking time to the next available slot
					dispatch(
						setBookingTime({ id, time: nextTimeSlot.startTime }),
					);
				}
				toggleConfirmationState(false);
				notify.show({
					text: intl.t('CHOOSE_ALTERNATIVE.TIME_NOT_AVAILABLE'),
					type: 'error',
					timeout: 4000,
				});
				return;
			}

			// If no next time slot available, remove the date and find next available date
			const availableDates = Object.keys(
				inventoryData?.inventoryMap || {},
			).sort();
			const nextAvailableDate = availableDates.find(d => d > date);

			if (nextAvailableDate) {
				const nextAvailableTime = getFirstAvailableTimeInTourDate(
					pricing,
					tourId,
					nextAvailableDate,
					time,
				);
				if (!isCombo) {
					dispatch(setBookingDate({ id, date: nextAvailableDate }));
					dispatch(setBookingTime({ id, time: nextAvailableTime }));
				}
			} else {
				// If no next date available, clear the booking time
				if (!isCombo) {
					dispatch(setBookingTime({ id, time: null }));
				}
			}
			dispatch(removeDateFromInventory({ id, date }));
			toggleConfirmationState(false);
			notify.show({
				text: intl.t('CHOOSE_ALTERNATIVE.DATE_NOT_AVAILABLE'),
				type: 'error',
				timeout: 4000,
			});
			trackEvent({
				eventName: ANALYTICS_EVENTS.RESCHEDULE_PAGE.ERROR_RESCHEDULING,
				'Booking ID': bookingId,
				Email: email,
				Date: date,
				Time: time,
				'Original Date': originalDate,
				'Original Time': originalTime,
			});
		};

		toggleConfirmationState(true);
		setIsLoading(true);

		if (JSON.parse(isRescheduleFlow)) {
			rescheduleBooking({
				bookingId,
				email,
				date,
				time,
				secureBookingId,
				successCallback,
				failureCallback,
			});
		} else {
			confirmAlternateSlot({
				bookingId,
				token,
				piid,
				date,
				time,
				successCallback,
				failureCallback,
			});
		}
	}, [
		slotConfirmed,
		time,
		date,
		originalDate,
		originalTime,
		pricing,
		tourId,
		isRescheduleFlow,
		booking?.selectedTourId,
		booking?.selectedDate,
		booking?.itineraryDetails?.bnpl?.amount?.value,
		booking?.itineraryDetails?.bnpl?.amount?.currencyCode,
		bookingId,
		email,
		redirectToBookingDetails,
		inventoryMapByTourDate,
		inventoryData?.inventoryMap,
		dispatch,
		id,
		intl,
		isCombo,
		rescheduleBooking,
		secureBookingId,
		confirmAlternateSlot,
		token,
		piid,
	]);

	if (!isPageReady || !bookingId || !token || isPriceFetchInProgress)
		return <BrandLoader isLoading />;

	return (
		<>
			<HelmetUtilities {...helmetFunctions} />
			<PageWrapper>
				<Conditional if={isCombo}>
					<ComboPageRescheduleSelection
						sortedInventoryDatesByTour={sortedInventoryDatesByTour}
						inventoryMapByTourDate={inventoryMapByTourDate}
						originalDate={originalDate}
						originalTime={originalTime}
						id={id}
						pricing={pricing}
						comboSelections={comboSelections}
						bookingId={bookingId}
					/>
				</Conditional>
				<Conditional if={!isCombo}>
					<NonComboPageRescheduleSelection
						inventoryData={inventoryData}
						lang={lang}
						booking={booking}
						sortedInventoryDatesByTour={sortedInventoryDatesByTour}
						inventoryMapByTourDate={inventoryMapByTourDate}
						originalDate={originalDate}
						originalTime={originalTime}
						id={id}
					/>
				</Conditional>
				<Box>
					<Conditional if={isBnplBooking}>
						<BNPLChargeInfo
							bnplInfo={booking?.itineraryDetails?.bnpl}
							cancellableUptoInMinutes={
								booking?.itineraryDetails?.cancellationPolicy?.[
									booking.bookingId
								]?.cancellableUpTo
							}
							chargeCancellationDeadlineHours={
								booking?.itineraryDetails?.bnpl
									?.chargeBeforeCancellationDeadlineHours
							}
							selectedDate={date}
							selectedTime={time ?? originalTime}
						/>
					</Conditional>
					<RescheduleCTAContainer>
						<Box className={styles.newBookingDetails}>
							<Text className={styles.newBookingtourFullName}>
								{tourFullName}
							</Text>
							<Text className={styles.newBookingDateAndTime}>
								{formattedDateAndTime}
							</Text>
						</Box>
						<Box className={styles.rescheduleCTA}>
							<Button
								as='button'
								size='medium'
								btnType='primary'
								primaryText={intl.t(
									'RESCHEDULE_PAGE.CONFIRM_RESCHEDULE',
								)}
								onClick={handleClick}
								disabled={slotConfirmed}
								data-qa-marker='next-button'
								overrideStyles={buttonStyles(lang)}
								state={isLoading ? 'loading' : 'default'}
							/>
						</Box>
					</RescheduleCTAContainer>
				</Box>
			</PageWrapper>
		</>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const id = getItineraryProductId(state, query.piid);

	return {
		id,
		params: query,
		location: getLocationObjectFromRouter(query, pathname, asPath),
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		inventoryData: getCalendarInventories(state, id),
		isPriceFetchInProgress: getPriceFetchingStatus(state, id),
		helmetFunctions: {
			title: 'Reschedule Booking',
			isNoIndex: true,
		},
	};
};

const mapDispatchToProps = {
	fetchItineraryDetails,
	confirmAlternateSlot,
	rescheduleBooking,
};

const ConnectedChooseAlternativePage = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return (
		<ChooseAlternativePage
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

const ChooseAlternativeScreen = withRouter(ConnectedChooseAlternativePage);

export default ChooseAlternativeScreen;
