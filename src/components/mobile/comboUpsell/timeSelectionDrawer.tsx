import React from 'react';
import { useSelector } from 'react-redux';

import TourTimeListItem from 'Components/common/tourTimeListItem';

import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getPriceTag, getTour } from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import { getPricing, getProduct } from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { strings } from 'Constants/strings';

import SlideUpPopup from '../slideUpPopup';

import UpsellBottomBar from './comboUpsellbottomBar';
import { TimeDrawerWrapper } from './styles';

interface ITimeSelectionBottomDrawer {
	onTimeDrawerClose: (...args: any) => void;
	onTimeSlotSelection: (...args: any) => void;
	productId: number; //TGID
	upsellProductTourId: number; //TID
	selectedDate: string | null;
	selectedTime: string | null;
}

const TimeSelectionBottomDrawer = ({
	onTimeDrawerClose,
	onTimeSlotSelection,
	productId,
	upsellProductTourId,
	selectedDate,
	selectedTime,
}: ITimeSelectionBottomDrawer) => {
	const { pricing, product } = useSelector(state => {
		return {
			pricing: getPricing(state, productId),
			product: getProduct(state, productId),
		};
	});

	if (!pricing || !selectedDate) {
		return null;
	}

	const { inventoryMapByTourDate, currency } = pricing || {};
	const tour = getTour(pricing, upsellProductTourId);
	const invSlots =
		inventoryMapByTourDate?.[upsellProductTourId]?.[selectedDate];
	const hasSingleVariant = !hasMultipleAvailableVariants(product);

	const onDropDownItemSelect = (selectedTimeKey: string) => {
		onTimeSlotSelection({
			selectedTimeKey,
			changeQuery: true,
			defaultSelection: false,
		});

		onTimeDrawerClose();
	};

	return (
		<div className='p-lr-20 p-b-20'>
			<SlideUpPopup
				visible={true}
				heading={'Your starting time'}
				onClose={onTimeDrawerClose}
			>
				<TimeDrawerWrapper>
					{invSlots?.map((slot: any) => {
						const { startTime } = slot;
						const isActive = startTime === selectedTime;
						const { endTime, duration } = getSchedule(tour, slot);
						const inventoryType = getInventoryType(tour);
						const openCloseTime = getOpenCloseTime(
							getHumanReadableTime(startTime)?.toUpperCase() ||
								null,
							endTime,
							inventoryType,
						);

						return (
							<TourTimeListItem
								key={startTime}
								timeSlot={startTime}
								isActive={isActive}
								//@ts-expect-error Type '{ price: any; originalPrice: any; discount: number; discountInPercent: number; currency: any; } | null' is not assignable to type 'Record<string, any>'.
								priceTag={getPriceTag(slot, currency)}
								singleTimeSlotMode={false}
								hasSingleVariant={hasSingleVariant}
								//@ts-expect-error Type '((selectedTimeKey: string) => void) | null' is not assignable to type '(...args: any[]) => any'.
								onDropDownItemSelect={
									isActive ? null : onDropDownItemSelect
								}
								duration={duration}
								inventoryType={inventoryType}
								openCloseTime={openCloseTime}
							/>
						);
					})}
				</TimeDrawerWrapper>
			</SlideUpPopup>
			<UpsellBottomBar
				bottomBarAction={onTimeDrawerClose}
				bottomBarText={strings.COMBO_UPSELL.CONFIRM_SELECTION}
				isSkippingEnabled={false}
			/>
		</div>
	);
};

export default TimeSelectionBottomDrawer;
