import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import DateList from 'Containers/common/horizontalDateList';

import Conditional from 'Components/common/conditional';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import {
	getBooking,
	getDeviceType,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { setBookingDate } from 'Actions/booking';

import { DEVICE_TYPE, TOUR_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { DateStripWrapper, Heading } from './styles';

const Calendar = dynamic(() => import('Containers/common/calendar'));

export const DateStrip: React.FC = () => {
	const { tgid, clearBookingSelection } = useVariantCard();
	const [showCalendar, setShowCalendar] = useState<boolean>(false);

	const { product, platform, booking, pricing } = useSelector(
		(state: any) => ({
			product: getProduct(state, tgid),
			platform: getDeviceType(state),
			booking: getBooking(state, tgid),
			pricing: getPricing(state, tgid),
		}),
	);

	const isMultiVariant = hasMultipleAvailableVariants(product);
	const dispatch = useDispatch();

	const handleCalendarClose = useCallback(() => {
		setShowCalendar(false);
		if (platform === DEVICE_TYPE.MOBILE)
			trackEvent({
				eventName: 'Select Page Drawer Closed',
				drawerType: 'Date',
			});
	}, [platform]);

	const handleMoreDatesClick = useCallback(() => {
		setShowCalendar(true);
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': tgid,
			'Calendar Type': 'popup',
			'Flow Type': isMultiVariant
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW,
		});
	}, [tgid, isMultiVariant]);

	useEffect(() => {
		if (
			!booking?.selectedDate &&
			pricing &&
			pricing?.sortedInventoryDates?.length
		) {
			dispatch(
				setBookingDate({
					id: tgid,
					date: pricing?.sortedInventoryDates[0],
					defaultSelection: true,
				}),
			);
		}
	}, [booking?.selectedDate, pricing]);

	return (
		<>
			<Conditional if={showCalendar}>
				<Calendar
					id={tgid}
					onClose={handleCalendarClose}
					trackCalendarDateSelected
					excludedClassesForClosingCalendar={[
						'more-dates-button',
						'more-dates-button-wrapper',
						'more-dates-button-text',
					]}
					isSeatmap={false}
					isLtt={false}
					disableTourChange={true}
					highlightSelectedDate
				/>
			</Conditional>
			<DateStripWrapper>
				<Heading>{strings.VP_TITLE_SELECT_DATE}</Heading>
				<DateList
					// @ts-expect-error TS(2769): No overload matches this call.
					id={tgid}
					onClickMoreDates={handleMoreDatesClick}
					onClose={handleCalendarClose}
					isCalendarOpen={showCalendar}
					onDateClick={clearBookingSelection}
					isSelectPageExperiment={true}
				/>
			</DateStripWrapper>
		</>
	);
};
