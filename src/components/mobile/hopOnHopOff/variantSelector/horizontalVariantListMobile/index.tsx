import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { css } from '@headout/pixie/css';

import VariantCardList from 'Containers/common/variantCardList';
import { Shimmer } from 'Containers/desktop/TimeList/timeList';
import TimeList from 'Containers/mobile/timeList';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';

import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import { getHumanReadableDate } from 'Utils/dateUtils';
import {
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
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

export const HorizontalVariantListMobile = ({
	isSingleTime,
	filterSelected,
	filterType,
	variantList,
}: {
	isSingleTime: boolean;
	filterSelected: string;
	filterType: string;
	variantList: any[];
}) => {
	const { query } = useRouter();
	const dispatch = useDispatch();

	const { id, lang } = query;
	const {
		product,
		pricing,
		booking,
		inventoryData,
		isPriceFetchInProgress,
		isSingleVariant,
		isGuidedTour,
	} = useSelector(state => {
		const product = getProduct(state, id);
		return {
			product,
			pricing: getPricing(state, id),
			booking: getBooking(state, id),
			inventoryData: getCalendarInventories(state, id),
			isPriceFetchInProgress: getPriceFetchingStatus(state, id),
			isSingleVariant: !hasMultipleAvailableVariants(product),
			isGuidedTour: isGuidedTourFlow(product),
		};
	});

	const { selectedVariantId, selectedTourId } = booking;
	const isOpenDated = isTourGroupOpenDated(product);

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
		notify.show({
			text:
				strings.VP_DATE_CHANGED +
				' ' +
				getHumanReadableDate(date, lang as any, 'MMMM DD'),
			type: 'warning',
		});

		dispatch(setBookingDate({ id, date }, false));
	};

	const changeBookingTime = ({ id, time }: TBookingTimeParams) => {
		dispatch(setBookingTime({ id, time }, false));
	};

	return (
		<>
			<Conditional
				if={
					!isSingleVariant &&
					!(isGuidedTour && variantList?.length === 1)
				}
			>
				<section>
					<div
						className={headingStyles}
						id='variant_selection_section'
					>
						{strings.VP_TITLE_SELECT_PREFERENCE}
					</div>
					<VariantCardList
						id={id}
						product={product}
						pricing={pricing}
						isOpenDated={isOpenDated}
						params={query}
						onVariantChange={setBookingVariant}
						onTourClick={setBookingTour}
						onSlotSelect={changeBookingSlot}
						setClosestAvailableDate={changeBookingDate}
						setBookingTime={changeBookingTime}
						selectedDate={changeBookingDate}
						selectedVariantId={selectedVariantId}
						inventoryData={inventoryData}
						isPriceFetchInProgress={isPriceFetchInProgress}
						routeToNextStepOnVariantClick={false}
						showVariantCardForSingleVariant={isFilterPropertiesFlow(
							product,
						)}
						shallowRouteToNextStepOnVariantClick
						isNewSelectPage
						filterSelected={filterSelected}
						filterType={filterType}
					/>
				</section>
			</Conditional>
			<Conditional if={isPriceFetchInProgress}>
				<Shimmer className={css({ margin: '1.5rem 1rem' })} />
			</Conditional>
			<Conditional
				if={!!selectedTourId && (isSingleTime || isSingleVariant)}
			>
				<div className={timeListContainerStyles}>
					<Conditional if={isSingleVariant && !isSingleTime}>
						<div className={headingStyles}>
							{strings.VP_TITLE_TIME}
						</div>
					</Conditional>
					<div className={singleTourTimeListStyles}>
						<TimeList
							id={id}
							tourId={selectedTourId}
							shouldAutoScroll={isSingleTime}
							showNewTimeSlot={isSingleTime}
							disableDefaultSelection={!isSingleTime}
							paginateTimeSlots
						/>
					</div>
				</div>
			</Conditional>
		</>
	);
};

const headingStyles = css({
	textStyle: 'heading.small',
	marginLeft: 'space.16',
	marginRight: 'space.16',
	marginBottom: 'space.16',
});

const timeListContainerStyles = css({
	'& .time-list': {
		paddingBottom: '0 !important',
	},
	'& .timelist-strip': {
		marginTop: '0 !important',
	},
});

const singleTourTimeListStyles = css({
	marginLeft: 'space.16',
	marginRight: 'space.16',
	'& .single-time-slot-mode': {
		margin: 0,
	},
	'& > div:first-child': {
		paddingBottom: 0,
	},
});
