import type { FC } from 'react';
import React from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';

import { CalendarIcon, ClockIcon } from 'Assets/svg/bookingPage';
import { PaxSvgNew } from 'Assets/svg/product';

import { getPaxValidation, getPriceProfile } from 'Utils/bookingUtils';
import {
	getCalendarFetchStatus,
	getParallelCalendarFetchStatus,
} from 'Utils/calendarUtils';
import { getEditedPaxString } from 'Utils/comboUpsell';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { stopEventPropagation } from 'Utils/gen';
import { getPriceFetchingStatusByProductId } from 'Utils/pricingUtils';
import {
	getBooking,
	getCalendarInventories,
	getPricing,
} from 'Utils/stateUtils';

import { FLEXIBLE_START_TIME } from 'Constants/constants';
import { strings } from 'Constants/strings';

import BottomDrawerSkeleton from './cardBottomDrawerSkeleton';
import type { ISelectionSection } from './cardSelectionSection';
import SelectionSection from './cardSelectionSection';
import FlexiTourTimeDetails from './flexiTourTimeDetails';
import { CardBottomDrawerStyled } from './styles';

const ICON_DIMENSIONS = {
	width: '16',
	height: '16',
};

interface ICardBottomDrawer {
	comboTourGroupId: number;
	defaultSelectedDate: string;
	hasFlexiStartTime: boolean;
	onDateSelectionDrawerOpen: (...args: any) => void;
	onPaxSelectionDrawerOpen: (...args: any) => void;
	onTimeSelectionDrawerOpen: (...args: any) => void;
	upsellProductTourId: number;
}

const CardBottomDrawer: FC<React.PropsWithChildren<ICardBottomDrawer>> = ({
	comboTourGroupId,
	defaultSelectedDate,
	hasFlexiStartTime,
	onDateSelectionDrawerOpen,
	onPaxSelectionDrawerOpen,
	onTimeSelectionDrawerOpen,
	upsellProductTourId,
}) => {
	const {
		comboBookingDetails,
		pricing,
		isCalendarTGIDFetchInProgress,
		isCalendarTIDFetchInProgress,
		isPriceFetchInPogress,
		// inventoryData,
	} = useSelector(state => ({
		comboBookingDetails: getBooking(state, comboTourGroupId) ?? {},
		pricing: getPricing(state, comboTourGroupId) ?? {},
		inventoryData:
			getCalendarInventories(
				state,
				comboTourGroupId,
				upsellProductTourId,
			) ?? {},
		isCalendarTGIDFetchInProgress: getParallelCalendarFetchStatus({
			state,
			id: comboTourGroupId,
		}),
		isCalendarTIDFetchInProgress: getCalendarFetchStatus({
			state,
			id: comboTourGroupId,
			tourId: upsellProductTourId,
		}),
		isPriceFetchInPogress: getPriceFetchingStatusByProductId(
			state,
			comboTourGroupId,
		),
	}));

	const { comboSelections } = comboBookingDetails;
	const comboSelectionByTourId = comboSelections?.[upsellProductTourId];
	const { selectedTourDate, selectedTourTime, tourSelectionMap } =
		comboSelectionByTourId ?? {};
	const { inventoryMapByTourDate } = pricing;
	const isInventoryAvailable =
		inventoryMapByTourDate?.[upsellProductTourId]?.[defaultSelectedDate];

	// const { inventoryMap } = inventoryData;
	// const isDateSelectionEnabled = !isUnavailableProduct(inventoryMap);
	const isDateSelectionEnabled = true;
	const isTimeSelectionEnabled = Boolean(
		selectedTourDate && !hasFlexiStartTime,
	);
	const isPaxSelectionEnabled = Boolean(
		selectedTourDate && (hasFlexiStartTime || selectedTourTime),
	);
	const humanReadableSelectedTourTime =
		selectedTourTime === FLEXIBLE_START_TIME
			? FLEXIBLE_START_TIME
			: getHumanReadableTime(selectedTourTime);

	if (
		isCalendarTGIDFetchInProgress ||
		isCalendarTIDFetchInProgress ||
		isPriceFetchInPogress ||
		(!isInventoryAvailable && isDateSelectionEnabled)
	) {
		return <BottomDrawerSkeleton />;
	}

	const onDateSelectionClicked = () => {
		if (isDateSelectionEnabled && defaultSelectedDate) {
			onDateSelectionDrawerOpen();
		}
	};

	const onTimeSelectionClicked = () => {
		if (isTimeSelectionEnabled) {
			onTimeSelectionDrawerOpen();
		}
	};

	const onPaxSelectionClicked = () => {
		if (isPaxSelectionEnabled) {
			onPaxSelectionDrawerOpen();
		}
	};

	const bookingObject = {};
	const priceProfile = getPriceProfile(pricing, bookingObject);
	const paxValidation = getPaxValidation(pricing, bookingObject);

	const sections: Array<ISelectionSection> = [
		{
			identifier: 'date-selection',
			isSelectionEnabled: isDateSelectionEnabled,
			isSelectionVisible: true,
			sectionDisplayText: selectedTourDate
				? selectedTourDate
				: strings.COMBO_UPSELL.SELECT_A_DATE,
			icon: (
				<CalendarIcon
					width={ICON_DIMENSIONS.width}
					height={ICON_DIMENSIONS.height}
				/>
			),
			onSelectionClick: (event: React.MouseEvent<HTMLDivElement>) => {
				stopEventPropagation(event, onDateSelectionClicked);
			},
		},
		{
			identifier: 'time-selection',
			isSelectionEnabled: isTimeSelectionEnabled,
			isSelectionVisible: !hasFlexiStartTime,
			sectionDisplayText: selectedTourTime
				? humanReadableSelectedTourTime
				: strings.COMBO_UPSELL.SELECT_A_TIME,
			icon: (
				<ClockIcon
					width={ICON_DIMENSIONS.width}
					height={ICON_DIMENSIONS.height}
				/>
			),
			onSelectionClick: (event: React.MouseEvent<HTMLDivElement>) => {
				stopEventPropagation(event, onTimeSelectionClicked);
			},
		},
		{
			identifier: 'pax-selection',
			isSelectionEnabled: isPaxSelectionEnabled,
			isSelectionVisible: true,
			sectionDisplayText: tourSelectionMap
				? getEditedPaxString(
						comboSelectionByTourId,
						priceProfile,
						paxValidation,
						tourSelectionMap,
				  )
				: strings.COMBO_UPSELL.WHO_COMING,
			icon: (
				<PaxSvgNew
					width={ICON_DIMENSIONS.width}
					height={ICON_DIMENSIONS.height}
				/>
			),
			onSelectionClick: (event: React.MouseEvent<HTMLDivElement>) => {
				stopEventPropagation(event, onPaxSelectionClicked);
			},
		},
	];

	return (
		<>
			<Conditional if={hasFlexiStartTime}>
				<FlexiTourTimeDetails
					pricing={pricing}
					selectedDate={selectedTourDate}
					upsellProductTourId={upsellProductTourId}
					defaultSelectedDate={defaultSelectedDate}
				/>
			</Conditional>
			<CardBottomDrawerStyled>
				{sections.map(section => (
					<SelectionSection key={section?.identifier} {...section} />
				))}
			</CardBottomDrawerStyled>
		</>
	);
};

export default CardBottomDrawer;
