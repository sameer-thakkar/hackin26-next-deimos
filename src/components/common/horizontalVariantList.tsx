import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import VariantCardList from 'Containers/common/variantCardList';

import usePriorityFilter from 'Hooks/usePriorityFilter';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import { getHumanReadableDate } from 'Utils/dateUtils';
import { isFilterPropertiesFlow } from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getSelectPageExperimentFlow,
} from 'Utils/stateUtils';

import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { strings } from 'Constants/strings';

import { notify } from './notify';

type TBookingVariantParams = {
	id: string;
	variantId: number | null;
	defaultSelection: boolean;
};

type TBookingTourParams = {
	id: string;
	tourId: string | null;
	defaultSelection: boolean;
};

type TBookingSlotParams = {
	id: string;
	pricing: unknown;
	time: string;
	tourId: string;
};

type TBookingDateParams = {
	id: string;
	date: string;
};

type TBookingTimeParams = {
	id: string;
	time: string;
};

export const HorizontalVariantList = () => {
	const { query } = useRouter();
	const dispatch = useDispatch();

	const { id, lang } = query;
	const { product, pricing, booking, inventoryData, isPriceFetchInProgress } =
		useSelector(state => ({
			product: getProduct(state, id),
			pricing: getPricing(state, id),
			booking: getBooking(state, id),
			inventoryData: getCalendarInventories(state, id),
			isPriceFetchInProgress: getPriceFetchingStatus(state, id),
		}));

	const { selectedVariantId, filterValue } = booking;
	const isOpenDated = isTourGroupOpenDated(product);

	const { priorityFilterType } = usePriorityFilter({ id: id as string });

	const setBookingVariant = ({
		id,
		variantId,
		defaultSelection,
	}: TBookingVariantParams) => {
		dispatch(
			setBookingVariantId({
				id,
				variantId: variantId ? Number(variantId) : null,
				defaultSelection,
			}),
		);
	};

	const setBookingTour = ({
		id,
		tourId,
		defaultSelection,
	}: TBookingTourParams) => {
		dispatch(
			setBookingTourId({
				id,
				tourId: tourId ? parseInt(tourId, 10) : null,
				defaultSelection,
			}),
		);
	};

	const changeBookingSlot = ({
		id,
		pricing,
		time,
		tourId,
	}: TBookingSlotParams) => {
		dispatch(setBookingSlot({ id, pricing, time, tourId }));
	};

	const changeBookingDate = ({ id, date }: TBookingDateParams) => {
		dispatch(setBookingDate({ id, date }, true));
	};

	const setClosestAvailableDate = ({ id, date }: TBookingDateParams) => {
		notify.show({
			text:
				strings.VP_DATE_CHANGED +
				' ' +
				getHumanReadableDate(date, lang as any, 'MMMM DD'),
			type: 'warning',
			timeout: 3000,
		});
		dispatch(setBookingDate({ id, date }, true));
	};

	const changeBookingTime = ({ id, time }: TBookingTimeParams) => {
		dispatch(setBookingTime({ id, time }, false));
	};

	const selectPageExperimentFlow = useSelector((state: any) =>
		getSelectPageExperimentFlow(state, id),
	);
	const isNewSelectPage = selectPageExperimentFlow?.desktop;

	return (
		<VariantCardList
			id={id}
			product={product}
			pricing={pricing}
			isOpenDated={isOpenDated}
			params={query}
			onVariantChange={setBookingVariant}
			onTourClick={setBookingTour}
			onSlotSelect={changeBookingSlot}
			setClosestAvailableDate={setClosestAvailableDate}
			setBookingTime={changeBookingTime}
			selectedDate={changeBookingDate}
			selectedVariantId={selectedVariantId}
			inventoryData={inventoryData}
			isPriceFetchInProgress={isPriceFetchInProgress}
			routeToNextStepOnVariantClick={false}
			showVariantCardForSingleVariant={isFilterPropertiesFlow(product)}
			filterSelected={filterValue}
			filterType={priorityFilterType}
			isNewSelectPage={isNewSelectPage}
		/>
	);
};
