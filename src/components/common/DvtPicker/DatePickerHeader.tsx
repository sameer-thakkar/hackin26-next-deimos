import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';

import { Box, Icon } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer';
import CalendarIcon from '@headout/onix/web/ui/stroke/Calendar';
import { css } from '@headout/pixie/css';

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
	showHoHoExperimentV2?: boolean;
	onDateChange: (selectedDate: string) => void;
	onMoreDatesClick: () => void;
	showHopOnHopOffRevampExperiment?: boolean;
	numberOfDaysToShow?: number;
	isNewSelectPage?: boolean;
	shouldShowMoreDates?: boolean;
	isNewDwebSelectPage?: boolean;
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
		showHoHoExperimentV2,
		showHopOnHopOffRevampExperiment,
		numberOfDaysToShow = 5,
		isNewSelectPage,
		isNewDwebSelectPage,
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

		if (!isCrossSell) {
			const banner = document.getElementById('hoho-banner');
			if (!banner) return;

			if (!showHopOnHopOffRevampExperiment && !isNewSelectPage) {
				window.scrollTo({
					top: banner.getBoundingClientRect().height + 1,
					behavior: 'smooth',
				});
			}
		}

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
			<HeaderMonthItem
				$showHopOnHopOffRevampExperiment={
					showHopOnHopOffRevampExperiment
				}
				$showHoHoExperimentV2={showHoHoExperimentV2}
			>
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
						<HeaderMonthItem
							$showHopOnHopOffRevampExperiment={
								showHopOnHopOffRevampExperiment
							}
							key='month-name'
							$isBetween
							$showHoHoExperimentV2={showHoHoExperimentV2}
						>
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
						$showHoHoExperimentV2={
							showHoHoExperimentV2 || isNewSelectPage
						}
						$showHopOnHopOffRevampExperiment={
							showHopOnHopOffRevampExperiment
						}
						$isSelectPageExperimentalFlow={isNewDwebSelectPage}
					>
						<div className='item'>
							<span className='day'>{weekday}</span>
							<span className='date'>{dateOfMonth}</span>
							<Conditional
								if={
									showHoHoExperimentV2 ||
									showHopOnHopOffRevampExperiment ||
									isNewSelectPage
								}
							>
								{listingPrice ? (
									<Box
										className={`price ${
											bestPriceAvialable &&
											showHopOnHopOffRevampExperiment
												? css({
														backgroundColor:
															'semantic.surface.light.success.2',
														textStyle:
															'Semantics/UI Label/Extra Small',
														color: 'semantic.text.grey.2',
														borderRadius:
															'radius.2',
														padding: '0.0625rem',
														height: '13px',
												  })
												: ''
										}`}
									>
										{priceAsString}
									</Box>
								) : (
									'_'
								)}
							</Conditional>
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
	}, [
		firstAvailableDate,
		selectedDate,
		dates,
		showHoHoExperimentV2,
		showHopOnHopOffRevampExperiment,
	]);

	return (
		<Header
			$showHopOnHopOffRevampExperiment={showHopOnHopOffRevampExperiment}
			$hasScrolled={hasScrolled}
			$borderRadius={isCrossSell ? '0' : undefined}
			$showHoHoExperimentV2={showHoHoExperimentV2 || isNewSelectPage}
			$showNewSelectPage={isNewSelectPage}
			id='date-picker-header'
		>
			{headerElements}
			<Conditional if={shouldShowMoreDates}>
				<div
					className='more-dates notranslate'
					onClick={onMoreDatesClick}
				>
					<Icon
						svg={CalendarIcon}
						color={
							showHopOnHopOffRevampExperiment
								? COLORS.GRAY.G2
								: undefined
						}
					/>
					{strings.HORIZONTAL_DATE_LIST.MORE_DATES}
				</div>
			</Conditional>
			<span id='selected-underline' ref={underlineRef}></span>
		</Header>
	);
};
