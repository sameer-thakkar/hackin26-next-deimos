import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { css, cx } from '@headout/pixie/css';

import VariantCardList from 'Containers/common/variantCardList';
import TimeList from 'Containers/mobile/timeList';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';

import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import { getHumanReadableDate } from 'Utils/dateUtils';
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
}: {
	isSingleTime: boolean;
}) => {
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
		notify.show(
			strings.VP_DATE_CHANGED +
				' ' +
				getHumanReadableDate(date, lang as any, 'MMMM DD'),
			'warning',
			30000,
		);

		dispatch(setBookingDate({ id, date }, false));
	};

	const changeBookingTime = ({ id, time }: TBookingTimeParams) => {
		dispatch(setBookingTime({ id, time }, false));
	};

	return (
		<div
			data-tab-name={strings.OPTIONS}
			id='Options'
			className='tab-detail-section'
		>
			<div className={headingStyles}>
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
				showVariantCardForSingleVariant={false}
				shallowRouteToNextStepOnVariantClick
			/>
			<Conditional if={!!selectedTourId && isSingleTime}>
				<div className={timeListContainerStyles}>
					<div className={headingStyles}>{strings.VP_TITLE_TIME}</div>
					<div className={singleTourTimeListStyles}>
						<TimeList
							id={id}
							tourId={selectedTourId}
							shouldAutoScroll={isSingleTime}
							showNewTimeSlot={true}
						/>
					</div>
				</div>
			</Conditional>
			<div className={cx(variantListDividerStyles)} />
		</div>
	);
};

const headingStyles = css({
	textStyle: 'Semantics/Heading/Small',
	padding: '1.5rem 1rem 0.75rem 1rem',
	marginBottom: 'space.16',
});

const timeListContainerStyles = css({
	'& .time-list': {
		paddingBottom: '0 !important',
	},
});

const singleTourTimeListStyles = css({
	margin: '0 1rem',
	marginTop: '-0.875rem',

	'& .single-time-slot-mode': {
		margin: 0,
	},
	'& > div:first-child': {
		paddingBottom: 0,
	},
});

const variantListDividerStyles = css({
	height: '1px',
	backgroundColor: 'transparent',
	marginLeft: '1rem',
	marginRight: '1rem',
	width: 'calc(100% - 2rem)',
	marginTop: '2rem',
	marginBottom: '1rem',
});
