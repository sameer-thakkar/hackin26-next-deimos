import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';

import {
	Header,
	HeaderDateItem,
	HeaderMonthItem,
} from 'Components/common/DvtPicker/styles';

import { CalendarIcon } from 'Assets/svg/bookingPage';

import { trackEvent } from 'Utils/analytics';
import {
	getSelectedDate,
	setBookingDate,
} from 'Utils/crossSell/stateSelectors';
import { computeDaysTillExperience, generateNextXDays } from 'Utils/dateUtils';
import {
	getCalendarInventories,
	getCurrentCityTimeZone,
} from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import SkeletonLoader from '../skeletonLoader';

import { useProductId } from './hooks/useProductId';

interface IDatePickerHeader {
	numberOfAvailableTours?: number;
	numberOfTimeSlotsAvailable?: number;
	numberOfTours?: number;
	isCrossSell?: boolean;
	tourGroupId?: string | number;
	onDateChange: (selectedDate: string) => void;
	onMoreDatesClick: () => void;
}

export const DatePickerHeader: React.FC<IDatePickerHeader> = (
	props: IDatePickerHeader,
) => {
	const {
		onMoreDatesClick,
		onDateChange,
		numberOfTimeSlotsAvailable,
		numberOfAvailableTours,
		numberOfTours,
		tourGroupId,
		isCrossSell = false,
	} = props;

	const { id } = useProductId({ tourGroupId, isCrossSell });
	const dispatch = useDispatch();

	const underlineRef = useRef<HTMLSpanElement>(null);
	const selectedDateRef = useRef<HTMLElement>(null);

	const { inventoryData, selectedDate, timezone } = useSelector(state => {
		return {
			inventoryData: getCalendarInventories(state, id),
			selectedDate: getSelectedDate(state, String(id), isCrossSell),
			timezone: getCurrentCityTimeZone(state),
		};
	});

	const firstAvailableDate = selectedDate
		? selectedDate
		: inventoryData?.sortedInventoryDates?.[0];

	const [dates, setDates] = useState(
		generateNextXDays({
			startDate: firstAvailableDate,
			numberOfDays: 5,
		}),
	);

	const onDateClicked = (date: string, index: number) => {
		if (date === selectedDate) return;

		dispatch(
			setBookingDate(
				{
					id: String(id),
					date,
					defaultSelection: false,
				},
				true,
				isCrossSell,
			),
		);
		onDateChange?.(date);
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_DATE_SELECTED,
			[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]: computeDaysTillExperience(
				date,
				timezone,
			),
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: 'User',
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			[ANALYTICS_PROPERTIES.PLACEMENT]: 'Dates Widget',
			[ANALYTICS_PROPERTIES.TIMESLOTS_AVAILABLE]:
				numberOfTimeSlotsAvailable,
			[ANALYTICS_PROPERTIES.AVAILABLE_TOURS]: numberOfAvailableTours,
			[ANALYTICS_PROPERTIES.NUMBER_OF_TOURS]: numberOfTours,
		});
	};

	useEffect(() => {
		const underlineElement = underlineRef.current;
		let selectedDateElement = selectedDateRef.current;

		const isNewDateOutOfRange = !dates.some(
			({ date: existingDate }) => existingDate === selectedDate,
		);

		if (isNewDateOutOfRange) {
			setDates(
				generateNextXDays({
					startDate: selectedDate,
					numberOfDays: 5,
				}),
			);
		}

		setTimeout(() => {
			if (underlineElement) {
				if (isNewDateOutOfRange) {
					selectedDateElement = document.getElementsByClassName(
						'date-header-item',
					)?.[0] as HTMLElement;
				}
				if (selectedDateElement)
					underlineElement.style.left = `${selectedDateElement.offsetLeft}px`;
			}
		}, 0);
	}, [selectedDate]);

	useEffect(() => {
		dispatch(
			setBookingDate(
				{
					id: String(id),
					date: firstAvailableDate,
					defaultSelection: false,
				},
				true,
				isCrossSell,
			),
		);
	}, []);

	const headerElements: JSX.Element[] = useMemo(() => {
		const items: JSX.Element[] = [];

		items.push(
			<HeaderMonthItem>
				<span className='month-name'>
					{dayjs(dates?.[0]?.date).format('MMM').toLocaleUpperCase()}
				</span>
			</HeaderMonthItem>,
		);

		if (dates.length) {
			dates.forEach(({ weekday, date }, index) => {
				const dateOfMonth = dayjs(date).format('D');
				const isAvailable = !!inventoryData?.inventoryMap[date];
				const isSelected = date === selectedDate;

				if (dateOfMonth === '1' && index !== 0) {
					items.push(
						<HeaderMonthItem key='month-name' $isBetween>
							<span className='month-name'>
								{dayjs(date).format('MMM').toLocaleUpperCase()}
							</span>
						</HeaderMonthItem>,
					);
				}
				items.push(
					<HeaderDateItem
						$unavailable={!isAvailable}
						$selected={isSelected}
						onClick={
							isAvailable
								? () => onDateClicked(date, index)
								: undefined
						}
						id={isSelected ? 'selected-date' : undefined}
						className='date-header-item'
						key={date}
						//@ts-ignore
						ref={isSelected ? selectedDateRef : null}
					>
						<div className='item'>
							<span className='day'>{weekday}</span>
							<span className='date'>{dateOfMonth}</span>
						</div>
					</HeaderDateItem>,
				);
			});
		}

		if (!dates.length) {
			Array.from({ length: 5 }).forEach((_, index) =>
				items.push(
					<SkeletonLoader
						width='48px'
						height='64px'
						borderRadius='0'
						key={index}
						className='item'
					/>,
				),
			);
		}

		return items;
	}, [firstAvailableDate, selectedDate, dates]);

	return (
		<Header $borderRadius={isCrossSell ? '0' : undefined}>
			{headerElements}
			<div className='more-dates' onClick={onMoreDatesClick}>
				<CalendarIcon />
				{strings.HORIZONTAL_DATE_LIST.MORE_DATES}
			</div>
			<span id='selected-underline' ref={underlineRef}></span>
		</Header>
	);
};
