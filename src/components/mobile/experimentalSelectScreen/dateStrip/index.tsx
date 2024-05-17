import React, { useCallback, useLayoutEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';

import { SmallCalendar } from 'Assets/smallCalendar';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import {
	categorizeDates,
	getCurrentDateInTimezone,
	getNextTwoDates,
} from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { buildDateListEntry } from 'Utils/gen';
import { getTourCityCode } from 'Utils/productUtils';
import { moveContainer } from 'Utils/scrollUtils';
import {
	getBooking,
	getCalendarInventories,
	getCitiesMap,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import {
	setBookingDate,
	setBookingPeople,
	setBookingTime,
} from 'Actions/booking';

import { SELECT_PAGE } from 'Constants/analytics';
import { INVENTORY_STATUS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	DateItem,
	DateStripContainer,
	DateStripWrapper,
	Heading,
} from './styles';

const Calendar = dynamic(() => import('Containers/common/calendar'));

type DateListEntry = { label: string; value: string };

export const DateStrip = () => {
	const [dateList, setDateList] = useState<DateListEntry[]>([]);

	const { tgid, showCalendar, toggleCalendar, setCardsLoading } =
		useVariantCard();
	const dispatch = useDispatch();

	const {
		booking: { selectedDate, isDefaultDate },
		pricing,
		calendarInventories: { sortedInventoryDates, inventoryMap },
		product,
		citiesMap,
	} = useSelector(state => {
		return {
			booking: getBooking(state, tgid),
			pricing: getPricing(state, tgid),
			calendarInventories: getCalendarInventories(state, tgid),
			product: getProduct(state, tgid),
			citiesMap: getCitiesMap(state),
		};
	});

	const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;

	const updateBookingDate = useCallback(
		(date: string, defaultSelection?: boolean) => {
			dispatch(
				setBookingDate({
					id: tgid,
					date,
					defaultSelection,
					isNonBookingFlow: false,
				}),
			);
		},
		[dispatch, tgid],
	);

	const computeIfSoldOut = useCallback(
		(date: string) => {
			const inventoryDetails = inventoryMap[date];
			if (
				inventoryDetails?.availableTourIds?.length > 0 &&
				inventoryDetails?.availability !== INVENTORY_STATUS.CLOSED
			) {
				return true;
			}

			return false;
		},
		[inventoryMap],
	);

	const removeSelection = useCallback(() => {
		if (selectedDate) {
			dispatch(
				setBookingTime({
					id: tgid,
					time: null,
					defaultSelection: false,
				}),
			);
			dispatch(
				setBookingPeople({
					id: tgid,
					pricing: pricing,
					people: {
						selectionMap: null,
						groupSize: null,
						defaultSelection: true,
					},
				}),
			);
		}
	}, [selectedDate, dispatch, tgid, pricing]);

	const handleDateItemClick = (dateItem: DateListEntry, index: number) => {
		if (!computeIfSoldOut(dateItem.value)) {
			notify.show(
				strings.NEW_SELECT_PAGE.UNAVAILABLE_DATE,
				'error',
				3000,
				{},
				false,
				true,
			);
			return;
		}
		if (selectedDate !== dateItem.value) {
			setCardsLoading(true);
			removeSelection();

			setTimeout(() => {
				moveContainer(
					window,
					document.getElementById('variantSection') as HTMLDivElement,
					60,
				);
			}, 600);

			updateBookingDate(dateItem.value);
			trackEvent({
				eventName: SELECT_PAGE.DATE_FILTER_APPLIED,
				'Date Selected': dateItem.label,
				Ranking: index + 1,
			});
		}
	};

	useLayoutEffect(() => {
		if (!sortedInventoryDates) return;
		if (!selectedDate) {
			const today = dayjs().startOf('day');
			const firstAvailableDate = sortedInventoryDates.find(
				(date: string) => dayjs(date).isSameOrAfter(today),
			);
			trackEvent({
				eventName: 'Exeperience Date Auto Selected',
				'Lead Time Days': dayjs(firstAvailableDate).diff(
					dayjs(today),
					'day',
				),
			});
			updateBookingDate(firstAvailableDate, true);
		}
	}, [selectedDate, sortedInventoryDates, updateBookingDate]);

	const handleDefaultDateSetup = ({
		today,
		tomorrow,
		otherDates,
	}: {
		today: string | null;
		tomorrow: string | null;
		otherDates: string[];
	}) => {
		setDateList([
			buildDateListEntry(today as string, strings.VPDB_TODAY),
			buildDateListEntry(tomorrow as string, strings.VPDB_TOM),
			buildDateListEntry(otherDates[0]),
		]);
	};

	const handleUserSelectedDate = ({
		today,
		tomorrow,
		otherDates,
	}: {
		today: string | null;
		tomorrow: string | null;
		otherDates: string[];
	}) => {
		const todaysDate = getCurrentDateInTimezone(timeZone);
		const currentDate = today
			? today
			: dayjs(todaysDate).format('YYYY-MM-DD');
		setDateList([
			buildDateListEntry(currentDate as string, strings.VPDB_TODAY),
			buildDateListEntry(tomorrow as string, strings.VPDB_TOM),
			buildDateListEntry(otherDates[0]),
		]);
	};

	useLayoutEffect(() => {
		if (
			!sortedInventoryDates ||
			!selectedDate ||
			dateList.some(item => item.value === selectedDate) ||
			!timeZone
		) {
			return;
		}

		const { today, tomorrow, otherDates } = categorizeDates(
			sortedInventoryDates,
			timeZone,
		);

		const isSelectedDateTodayOrTomorrow =
			selectedDate === today || selectedDate === tomorrow;

		if (isSelectedDateTodayOrTomorrow) {
			if (isDefaultDate) {
				handleDefaultDateSetup({ today, tomorrow, otherDates });
			} else {
				handleUserSelectedDate({ today, tomorrow, otherDates });
			}
		} else {
			const updatedDates = getNextTwoDates(selectedDate).map(
				(dateItem: string) => buildDateListEntry(dateItem),
			);
			setDateList(updatedDates);
		}
	}, [sortedInventoryDates, selectedDate, isDefaultDate, dateList, timeZone]);

	return (
		<>
			<Conditional if={showCalendar}>
				<Calendar
					id={tgid}
					onClose={() => {
						removeSelection();
						setCardsLoading(true);
						toggleCalendar(false);
						trackEvent({
							eventName: 'Select Page Drawer Closed',
							drawerType: 'Date',
						});
					}}
					trackCalendarDateSelected={true}
					excludedClassesForClosingCalendar={[
						'more-dates-button',
						'more-dates-button-wrapper',
						'more-dates-button-text',
					]}
					isSeatmap={false}
					isLtt={false}
					disableTourChange={true}
					highlightSelectedDate={true}
				/>
			</Conditional>
			<DateStripWrapper>
				<Heading>{strings.VP_TITLE_SELECT_DATE}</Heading>
				<DateStripContainer>
					{dateList.map((dateItem: any, index: number) => {
						return (
							<DateItem
								key={dateItem.value + index}
								onClick={() =>
									handleDateItemClick(dateItem, index)
								}
								$isActive={selectedDate === dateItem.value}
								$isAvailable={computeIfSoldOut(dateItem.value)}
								$addLeftMargin={index === 0}
							>
								{dateItem.label}
							</DateItem>
						);
					})}
					<DateItem
						$isActive={false}
						$isLastChild={true}
						$isAvailable={true}
						onClick={() => {
							trackEvent({
								eventName: 'More Dates Clicked',
							});
							toggleCalendar(true);
						}}
					>
						<div>
							<SmallCalendar />
						</div>
						{strings.HORIZONTAL_DATE_LIST.MORE_DATES}
					</DateItem>
				</DateStripContainer>
			</DateStripWrapper>
		</>
	);
};
