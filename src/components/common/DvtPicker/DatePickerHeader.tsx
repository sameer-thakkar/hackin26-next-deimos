import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';

import { Box, Icon } from '@headout/eevee';
import CalendarIcon from '@headout/onix/web/ui/stroke/Calendar';

import {
	Header,
	HeaderDateItem,
	HeaderMonthItem,
} from 'Components/common/DvtPicker/styles';

import { trackEvent } from 'Utils/analytics';
import {
	getSelectedDate,
	setBookingDate,
} from 'Utils/crossSell/stateSelectors';
import { getPriceFormatWithTrimRule, TRIM_RULES } from 'Utils/currencyUtils';
import { computeDaysTillExperience, generateNextXDays } from 'Utils/dateUtils';
import {
	getCalendarInventories,
	getCurrenciesMap,
	getCurrentCityTimeZone,
} from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import Conditional from '../conditional';
import SkeletonLoader from '../skeletonLoader';

import { useIsBestPriceAvailabe } from './hooks/useIsBestPriceAvialable';
import { useProductId } from './hooks/useProductId';

interface IDatePickerHeader {
	numberOfAvailableTours?: number;
	numberOfTimeSlotsAvailable?: number;
	numberOfTours?: number;
	isCrossSell?: boolean;
	tourGroupId?: string | number;
	onDateChange: (selectedDate: string) => void;
	onMoreDatesClick: () => void;
	numberOfDaysToShow?: number;
	isNewSelectPage?: boolean;
	shouldShowMoreDates?: boolean;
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
		numberOfDaysToShow = 5,
		isNewSelectPage,
		shouldShowMoreDates = true,
	} = props;

	const { id } = useProductId({ tourGroupId, isCrossSell });
	const dispatch = useDispatch();

	const underlineRef = useRef<HTMLSpanElement>(null);
	const selectedDateRef = useRef<HTMLElement>(null);

	const [hasScrolled, setHasScrolled] = useState(false);
	const { inventoryData, selectedDate, timezone, currenciesMap } =
		useSelector(state => {
			return {
				inventoryData: getCalendarInventories(state, id),
				selectedDate: getSelectedDate(state, String(id), isCrossSell),
				timezone: getCurrentCityTimeZone(state),
				currenciesMap: getCurrenciesMap(state),
			};
		});
	const isBestPriceAvailable = useIsBestPriceAvailabe({
		productID: String(id),
	});
	const firstAvailableDate = selectedDate
		? selectedDate
		: inventoryData?.sortedInventoryDates?.[0];

	const [dates, setDates] = useState(
		generateNextXDays({
			startDate: firstAvailableDate,
			numberOfDays: numberOfDaysToShow,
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
					numberOfDays: numberOfDaysToShow,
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
		if (isNewSelectPage) return;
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

	useEffect(() => {
		if (isCrossSell) return;

		const checkIfScrolled = () => {
			if (window.scrollY > 112) {
				setHasScrolled(true);
			} else {
				setHasScrolled(false);
			}
		};
		window.addEventListener('scroll', checkIfScrolled, { passive: true });

		return () => {
			window.removeEventListener('scroll', checkIfScrolled);
		};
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
				const { listingPrice } =
					inventoryData?.inventoryMap?.[date] ?? {};
				const { currency } = inventoryData;

				const bestPriceAvialable = isBestPriceAvailable({
					listingPrice,
				});

				const currencyObj = currenciesMap[currency];
				const priceAsString = getPriceFormatWithTrimRule(
					listingPrice,
					currencyObj,
					TRIM_RULES.NONE,
				);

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
							{listingPrice ? (
								<Box className='price'>{priceAsString}</Box>
							) : (
								'_'
							)}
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
		<Header
			$hasScrolled={hasScrolled}
			$borderRadius={isCrossSell ? '0' : undefined}
			id='date-picker-header'
		>
			{headerElements}
			<Conditional if={shouldShowMoreDates}>
				<div
					className='more-dates notranslate'
					onClick={onMoreDatesClick}
				>
					<Icon svg={CalendarIcon} />
					{strings.HORIZONTAL_DATE_LIST.MORE_DATES}
				</div>
			</Conditional>
			<span id='selected-underline' ref={underlineRef}></span>
		</Header>
	);
};
