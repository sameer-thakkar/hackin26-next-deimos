import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Image from '@headout/aer/src/atoms/Image';
import TextBlock from '@headout/aer/src/atoms/TextBlock';

import HorizontalDateList from 'Containers/common/horizontalDateList';
import SingleTourDate from 'Containers/common/singleDate';

import Conditional from 'Components/common/conditional';
import LinkCTA from 'Components/common/linkCTA';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { Reviews } from 'Components/common/productCardComponent/styles';
import FilterTime from 'Components/common/seatmapSelectPage/timeSelection';
import UndoSeatDeletion from 'Components/common/seatmapSelectPage/undoSeatDeletion';
import SkeletonLoader from 'Components/common/skeletonLoader';
import type { seatMapSelectionPanelProps } from 'Components/desktop/seatmapDateTimeSelectionPanel/intefrace';
import {
	DateSelection,
	PanelWrapper,
	SelectDateTitleBlock,
	TimeSelection,
	TourDescriptor,
	TourDescriptorContent,
} from 'Components/desktop/seatmapDateTimeSelectionPanel/styles';

import { LocationPinIcon } from 'Assets/svg/bookingPage';
import { StarSvg } from 'Assets/svg/feedPage';

import { trackEvent } from 'Utils/analytics';
import { isSingleDateProduct } from 'Utils/bookingFlowUtils';
import { isLttShow } from 'Utils/bookingUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { getLocalizedCount } from 'Utils/localizationUtils';
import { getDistinctTimes } from 'Utils/pricingUtils';
import { getAddressAsString } from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrentLanguageCode,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import { setBookingDate, setBookingTime } from 'Actions/booking';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	HARRY_POTTER_CURSED_CHILD_TGID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

const SeatMapSelectionPanel = ({
	id,
	showUndo,
	undoSeatClear,
	hasPromotionBanner,
	currency,
}: seatMapSelectionPanelProps) => {
	const dispatch = useDispatch();
	const router = useRouter();

	const product = useSelector(state => getProduct(state, id));
	const pricing = useSelector(state => getPricing(state, id));
	const booking = useSelector(state => getBooking(state, id));
	const host = useSelector(state => getHost(state));
	const inventoryData = useSelector(state =>
		getCalendarInventories(state, id),
	);
	const lang = useSelector(state => getCurrentLanguageCode(state));

	const { selectedDate, selectedTime } = booking;
	const { inventoryMap } = inventoryData ?? {};
	const isLtt = isLttShow(host);
	const {
		name,
		url,
		reviewsDetails: {
			reviewsCount,
			averageRating,
			ratingsCount,
			showRatings,
		},
	} = product;
	const imageUrl =
		product && product?.imageUploads && product?.imageUploads?.[0]
			? product?.imageUploads?.[0]?.url
			: null;
	const imgixUrl = getImgixUrl({
		url: imageUrl,
		height: 120,
		quality: 25,
	});
	const ratingsPresent = averageRating > 0 && reviewsCount > 0 && showRatings;
	const address: string = getAddressAsString(product);
	const { availabilities } = pricing;
	const availableTimeSlotsLength = getDistinctTimes(
		availabilities,
		{ date: selectedDate },
		true,
	)?.length;
	const showTimeHeading = availableTimeSlotsLength > 1;
	const isSingleDateTour = isSingleDateProduct(inventoryMap);
	const isHarryPotterTgid = String(id) === HARRY_POTTER_CURSED_CHILD_TGID;

	const isSeatmapSelectPage = doesCurrentRouteIncludeString(
		BOOKING_FLOW_STAGE.SEATMAP_SELECT,
		router,
	);

	const [isCalendarOpen, setCalendarOpen] =
		useState<boolean>(isSeatmapSelectPage);
	const [isSelectPageFirstCalendar, setIsSelectPageFirstCalendar] =
		useState<boolean>(isSeatmapSelectPage);
	const [highlightInCalendar, setHighlightInCalendar] = useState<boolean>(
		!isSeatmapSelectPage,
	);

	const getTimeSlotHeading = () => {
		if (isHarryPotterTgid) return strings.LTT.TWO_PART_SHOW;
		if (showTimeHeading) return strings.LTT.SELECT_TIME;
		return '';
	};

	const timeSlotHeading = getTimeSlotHeading();

	const getTimeSection = () => {
		if (!pricing || !selectedDate || availableTimeSlotsLength === 0)
			return (
				<TimeSelection>
					<SkeletonLoader
						className='heading'
						width='100%'
						height='2rem'
						borderRadius='0.4rem'
					/>
					<SkeletonLoader
						className='time-slot-skeleton'
						width='100%'
						height='6rem'
						borderRadius='0.4rem'
					/>
					<SkeletonLoader
						className='time-slot-skeleton'
						width='100%'
						height='6rem'
						borderRadius='0.4rem'
					/>
				</TimeSelection>
			);
		return (
			<TimeSelection>
				<Conditional if={timeSlotHeading}>
					<div className='heading'>{timeSlotHeading}</div>
				</Conditional>
				<FilterTime
					pricing={pricing}
					date={selectedDate}
					filteredTime={selectedTime}
					autoSelect={true}
					showSpinningLoader={false}
				/>
			</TimeSelection>
		);
	};

	return (
		<PanelWrapper hasPromotionBanner={hasPromotionBanner}>
			<TourDescriptor>
				<Image
					src={imgixUrl}
					style={{
						maxHeight: 60,
						aspectRatio: '16 / 10',
						borderRadius: '4px',
					}}
					fit='cover'
					alt={`${name} poster`}
				/>
				<TourDescriptorContent>
					<LinkCTA
						href={url as string}
						heavy
						as='anchor'
						text={name}
						size='regular'
						onClick={() => {
							trackEvent({
								eventName: ANALYTICS_EVENTS.REDIRECT_CLICKED,
							});
						}}
					/>
					<div className='rating-container'>
						<div className='product-rating'>
							<Conditional if={showRatings}>
								<StarSvg className='star-svg' />
							</Conditional>
							<LSpan className='rating-count'>
								{showRatings
									? averageRating.toFixed(1)
									: strings.CMN_NEW}
							</LSpan>
						</div>
						<Conditional if={ratingsPresent}>
							<Reviews className={'review-count'}>
								({getLocalizedCount(reviewsCount, lang)})
							</Reviews>
						</Conditional>
					</div>
					<div className='experience-location'>
						<LocationPinIcon /> {address?.split(',')?.[0]}
					</div>
				</TourDescriptorContent>
			</TourDescriptor>
			<DateSelection
				isSingleDate={isSingleDateTour}
				isSingleTime={availableTimeSlotsLength === 1}
			>
				<Conditional if={isSingleDateTour}>
					<SingleTourDate id={id} showDateOnly isNarrow />
				</Conditional>
				<Conditional if={!isSingleDateTour}>
					<SelectDateTitleBlock>
						<TextBlock
							as='h2'
							className='block'
							typeSetLabel={TYPE_LABELS.HEADING_XS}
						>
							{strings.VP_TITLE_SELECT_DATE}
						</TextBlock>
						<TextBlock
							className='block'
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
						>
							{strings.formatString(
								strings.HORIZONTAL_DATE_LIST.FOOTNOTE,
								`${currency?.code || ''} (${
									currency?.localSymbol || ''
								})`,
							)}
						</TextBlock>
					</SelectDateTitleBlock>
					<HorizontalDateList
						// @ts-expect-error
						id={id}
						selectedDate={selectedDate}
						isSeatMap
						routeToBookingFlow={false}
						pricing={pricing}
						onSeatMapDateChange={(date: any) => {
							dispatch(setBookingDate({ id, date }));
							dispatch(setBookingTime({ id, time: null }));
						}}
						isCalendarOpen={isCalendarOpen}
						isNarrow
						onClickMoreDates={() => setCalendarOpen(true)}
						onClose={() => {
							setCalendarOpen(false);
							setIsSelectPageFirstCalendar(false);
							setHighlightInCalendar(true);
						}}
						afterDateChange={() => {
							dispatch(setBookingTime({ id, time: null }));
							setHighlightInCalendar(true);
						}}
						showTimeSlotsInCalendar={isSelectPageFirstCalendar}
						highlightSelectedDateInCalendar={highlightInCalendar}
						isLtt={isLtt}
					/>
				</Conditional>
			</DateSelection>
			{getTimeSection()}
			<Conditional if={showUndo}>
				<UndoSeatDeletion onClick={undoSeatClear} />
			</Conditional>
		</PanelWrapper>
	);
};

export default SeatMapSelectionPanel;
