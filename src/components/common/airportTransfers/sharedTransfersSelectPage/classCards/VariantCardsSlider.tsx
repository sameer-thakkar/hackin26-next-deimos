import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';

import VariantCardList from 'Containers/common/variantCardList';
import type { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import { notify } from 'Components/common/notify';

import { getVariantId, isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import type { TTourIdPropertiesMap } from 'Utils/sharedAirportTransfer/types';
import {
	getBooking,
	getInventoryMap,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { strings } from 'Constants/strings';

import { VariantCardListContainer } from './style';

interface VariantCardsProps {
	selectedDate: string;
	selectedTourId: number | undefined;
	selectionState: TPropertiesSelectionState;
	tourIdPropertiesMap: TTourIdPropertiesMap;
}

export const VariantCardsSlider = ({
	selectedDate,
	selectedTourId,
	selectionState,
	tourIdPropertiesMap,
}: VariantCardsProps) => {
	const dispatch = useDispatch();
	const [autoScrollTimeEl, toggleAutoScrollTimeEl] = useState(false);

	const { query } = useRouter();

	const productId = query.id as string;

	const { pricing, product, isPriceFetchInProgress, filterValue } =
		useSelector(state => ({
			inventoryMap: getInventoryMap(state, productId),
			pricing: getPricing(state, productId),
			product: getProduct(state, productId),
			isPriceFetchInProgress: getPriceFetchingStatus(state, productId),
			filterValue: getBooking(state, productId)?.filterValue,
		}));

	const onClosestAvailableClick = (props?: {
		dateSelected?: string;
		prevDate?: string;
	}) => {
		const { dateSelected } = props ?? {};
		notify.show({
			text: `${strings.VP_DATE_CHANGED} ${dayjs(
				dateSelected ?? selectedDate,
			).format('MMMM DD')}`,
			type: 'warning',
		});
		toggleAutoScrollTimeEl(true);
	};

	const isOpenDated = isTourGroupOpenDated(product);

	const onTourClick = ({ id, tourId }: { id: string; tourId: number }) => {
		dispatch(
			setBookingTourId({
				id,
				tourId,
			}),
		);

		if (PlatformUtils.isDesktop() && !!tourId) {
			setTimeout(() => {
				const tourSelectionSection = document.querySelector(
					'.tour-selection-section',
				);
				tourSelectionSection?.scrollIntoView({
					behavior: 'smooth',
					block: 'end',
				});
			}, 300);
		}
	};

	const setClosestAvailableDate = ({
		id,
		date,
	}: {
		id: string;
		date: string;
	}) => {
		dispatch(
			setBookingDate({
				id,
				date: date,
			}),
		);
	};

	const onSetBookingTime = ({ id, time }: { id: string; time: string }) => {
		dispatch(
			setBookingTime({
				id,
				time,
			}),
		);
	};

	const onVariantChange = ({
		id,
		variantId,
	}: {
		id: string;
		variantId: number;
	}) => {
		dispatch(
			setBookingVariantId({
				id,
				variantId,
			}),
		);
	};

	const selectedVariantId = selectedTourId
		? getVariantId(pricing, selectedTourId)
		: undefined;

	const onSlotSelect = (args: any) => dispatch(setBookingSlot(args));

	const pointToPointTransferState = {
		isPointToPointTransfer: true,
		selectionState: {
			...selectionState,
			TIER: null,
		},
		tourIdPropertiesMap,
	};

	return (
		<VariantCardListContainer>
			<VariantCardList
				params={query}
				id={productId}
				shouldAutoScroll={autoScrollTimeEl}
				product={product}
				pricing={pricing}
				onTourClick={onTourClick}
				setClosestAvailableDate={setClosestAvailableDate}
				setBookingTime={onSetBookingTime}
				onClosestAvailableClick={onClosestAvailableClick}
				onVariantChange={onVariantChange}
				onSlotSelect={onSlotSelect}
				toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
				isOpenDated={isOpenDated}
				selectedVariantId={selectedVariantId}
				filterValue={filterValue}
				isPriceFetchInProgress={isPriceFetchInProgress}
				pointToPointTransferState={pointToPointTransferState}
			/>
		</VariantCardListContainer>
	);
};
