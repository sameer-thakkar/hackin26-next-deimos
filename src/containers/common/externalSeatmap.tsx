import React, { memo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Calendar from 'Containers/common/calendar';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import Conditional from 'Components/common/conditional';
import { ExternalIframeWrapper } from 'Components/common/externalSeatmap';
import RenderOneOf from 'Components/common/renderOneOf';
import SeatmapDateTimeSelectionDrawer from 'Components/mobile/seatmapDateTimeSelectionDrawer';

import { useExternalSeatmap } from 'Hooks/useExternalSeatmap';
import { trackDateSelected } from 'Utils/analytics';
import { getFirstSlotForSelectedTour } from 'Utils/bookingFlowUtils';
import { getDateWeekRange } from 'Utils/pricingUtils';
import { getBooking, getPricing } from 'Utils/stateUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import { fetchPricingForRange } from 'Thunks/pricing';
import {
	setBookingDate,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';

const ExternalSelectWrapper = styled.div`
	width: 100vw;
	display: flex;
	flex-direction: column;
`;

type BookingFlowCalendarProps = {
	isMobile: boolean;
	id: string;
	showCalendar: boolean;
	hideCalendar: () => void;
};

type ExternalSeatmapProps = {
	isMobile?: boolean;
};

const BookingFlowCalendar: React.FC<
	React.PropsWithChildren<BookingFlowCalendarProps>
> = ({ isMobile, id, showCalendar, hideCalendar }) => {
	const dispatch = useDispatch();

	const { selectedDate, selectedTime } = useSelector(state =>
		getBooking(state, id),
	);

	const pricing = useSelector(state => getPricing(state, id));

	const router = useRouter();

	function onTimeChange({ id, time, defaultSelection }: any) {
		dispatch(setBookingTime({ id, time, defaultSelection }));
	}

	function resetBookingTime({ id }: { id: string }) {
		dispatch(setBookingTime({ id, time: null }));
	}

	function onFetchPricing({ id, lang, selectedDate }: any) {
		const dateRange = getDateWeekRange({ selectedDate } as any) ?? {};

		return dispatch(
			fetchPricingForRange({
				productId: id,
				lang: lang,
				useSeatmapPrices: true,
				selectedDate,
				flushExistingInventories: true,
				...dateRange,
			}),
		);
	}

	const handleDefaultState = () => {
		const firstDate = pricing.sortedInventoryDates?.[0];
		const { tourId } = pricing.availabilities.find(
			(inv: any) => inv?.startDate === firstDate,
		);
		const tour = pricing.tourMap?.[String(tourId)]?.[0];
		const variantId = tour?.variantId;

		const defaultSlot = getFirstSlotForSelectedTour({
			pricing,
			selectedDate: firstDate,
			tourId,
		});

		dispatch(
			setBookingTourId(
				{
					id,
					tourId: parseInt(tourId, 10),
					defaultSelection: true,
				},
				false,
			),
		);

		dispatch(
			setBookingDate({
				id,
				date: firstDate,
				defaultSelection: true,
			}),
		);

		dispatch(
			setBookingVariantId(
				{
					id,
					variantId: Number(variantId),
					defaultSelection: true,
				},
				false,
			),
		);

		dispatch(setBookingTime({ id, time: defaultSlot.startTime }));
	};

	useEffect(() => {
		if ((!selectedDate || !selectedTime) && pricing) {
			if (
				doesCurrentRouteIncludeString(
					BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT,
					router,
				)
			)
				handleDefaultState();
		}
	}, []);

	return (
		<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
			<SeatmapDateTimeSelectionDrawer
				id={id}
				isOpen={showCalendar ?? false}
				autoSelectTimeSlots={true}
				openCalendarFirst={true}
				handleToggle={hideCalendar}
				highlightSelectedTimeSlot={true}
			/>
			<Calendar
				id={id}
				trackDateSelected={trackDateSelected}
				onClose={hideCalendar}
				changeQueryOnSelection={true}
				trackCalendarDateSelected={false}
				onTimeChange={onTimeChange}
				isGetTicketsClicked={false}
				useGetTicketsClicked={false}
				showTimeSlots={true}
				onFetchPricing={onFetchPricing}
				isSeatmap={true}
				isLtt={true}
				afterDateChange={() => {
					resetBookingTime({ id: id as string });
				}}
				routeToBookingFlow={false}
				excludedClassesForClosingCalendar={[
					'date-selection-wrapper',
					'date-selection-button',
					'dropdown-div',
					'dropdown-svg',
				]}
			/>
		</RenderOneOf>
	);
};

const ExternalSeatmap: React.FC<
	React.PropsWithChildren<ExternalSeatmapProps>
> = ({ isMobile = false }) => {
	const {
		showCalendar,
		hideCalendar,
		id,
		editCalendar,
		seatmapContainerRef,
		externalSeatmapHtml,
		iframeLoadingStartTime,
		iframeLoaded,
		setIframeLoaded,
	} = useExternalSeatmap();

	return (
		<ExternalSelectWrapper ref={seatmapContainerRef}>
			<Conditional if={!isMobile}>
				<BookingFlowHeader isSeatmap />
			</Conditional>
			<Conditional if={showCalendar}>
				<BookingFlowCalendar
					showCalendar={showCalendar}
					hideCalendar={hideCalendar}
					isMobile={isMobile}
					id={id as string}
				/>
			</Conditional>
			<ExternalIframeWrapper
				// @ts-expect-error
				externalSeatmapHtml={externalSeatmapHtml as string}
				onEditClick={editCalendar}
				isMobile={isMobile}
				id={id as string}
				iframeLoaded={iframeLoaded}
				setIframeLoaded={setIframeLoaded}
				iframeLoadingStartTime={iframeLoadingStartTime}
			/>
		</ExternalSelectWrapper>
	);
};

ExternalSeatmap.displayName = 'External Seatmap';

export default ExternalSeatmap;
