import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import TimeList from 'Containers/mobile/timeList';

import Conditional from 'Components/common/conditional';
import { DraggableBottomSheet } from 'Components/common/draggableBottomSheet.tsx';

import { BottomsheetBack } from 'Assets/svg/bottomsheetBack';
import { CrossIconSvg } from 'Assets/svg/mobile/bookingPage';
import { TicketIcon } from 'Assets/svg/ticket';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import {
	getBookingFlowRoute,
	getBookingFlowUrl,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getCustomerCount, getTotalGuestCount } from 'Utils/bookingUtils';
import { formatDate, getHumanReadableTime } from 'Utils/dateUtils';
import { getTourCityCode } from 'Utils/productUtils';
import {
	getBooking,
	getCitiesMap,
	getCurrentLanguageCode,
	getGroupSize,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

import { setBookingSlot } from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_STAGES,
	MWEB_DRAWER_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import {
	BottomSheetHeader,
	ContentWrapper,
	PaxListWrapper,
	TimeListWrapper,
} from './styles';

const BottomBar = dynamic(() => import('../../../bottombar'));

const SelectPaxScreenMobile = dynamic(
	() => import('Containers/mobile/selectPaxScreen'),
);

export const TimePaxBottomSheet = ({ tour, tgid }: any) => {
	const [enableDrag, toggleDrag] = useState(true);

	const { bookingStage, changeBookingState, isDefaultTime } =
		useVariantCard();

	const timeListRef = useRef<HTMLDivElement>(null);
	const paxListRef = useRef<HTMLDivElement>(null);

	const dispatch = useDispatch();

	useEffect(() => {
		if (bookingStage)
			trackEvent({
				eventName: 'Select Page Drawer Open',
				'Drawer Type':
					bookingStage === BOOKING_STAGES.PAX_SELECTION
						? 'Pax Drawer'
						: 'Time Drawer',
			});
	}, [bookingStage]);

	const {
		booking: {
			selectedDate,
			selectionMap,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			instantCheckout,
			tourSelectionMap,
			tourGroupSize,
		},
		product,
		lang,
		groupSize,
		pricing,
	} = useSelector(state => ({
		product: getProduct(state, tgid),
		lang: getCurrentLanguageCode(state),
		groupSize: getGroupSize(state, tgid),
		booking: getBooking(state, tgid),
		pricing: getPricing(state, tgid),
	}));

	useEffect(() => {
		toggleDrag(true);
		let element: any;
		if (bookingStage === BOOKING_STAGES.PAX_SELECTION)
			element = paxListRef.current;
		else element = timeListRef.current;

		if (!element) return;

		const handleContentScroll = () => {
			toggleDrag(element.scrollTop <= 0);
		};

		element.addEventListener('scroll', handleContentScroll);
		return () => element.removeEventListener('scroll', handleContentScroll);
	}, [paxListRef, timeListRef, bookingStage]);

	const getNextRoute = useCallback(
		(nextStage: string) =>
			getBookingFlowRoute({
				lang,
				stage: nextStage,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				couponCode: null,
			}),
		[
			lang,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			selectionMap,
			groupSize,
		],
	);

	const getNextUrl = useCallback(
		(nextStage: string) =>
			getBookingFlowUrl({
				id: tgid,
				lang,
				stage: nextStage,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				couponCode: null,
			}),
		[
			tgid,
			lang,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			selectionMap,
			groupSize,
		],
	);

	const checkoutRoute = getNextRoute(BOOKING_FLOW_STAGE.CHECKOUT);
	const checkoutUrl = getNextUrl(BOOKING_FLOW_STAGE.CHECKOUT);
	const comboUpsellRoute = getNextRoute(BOOKING_FLOW_STAGE.COMBO_UPSELL);
	const comboUpsellUrl = getNextUrl(BOOKING_FLOW_STAGE.COMBO_UPSELL);
	const isOpenDated = isTourGroupOpenDated(product);

	const citiesMap = useSelector(state => getCitiesMap(state));
	const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;

	const paxError = useMemo(() => {
		const count = getCustomerCount({
			selectionMap: selectionMap,
			groupSize: groupSize,
		});
		return count < 1 ? strings.CP_VALIDATION_TEXT.SINGULAR : '';
	}, [selectionMap, groupSize]);

	useEffect(() => {
		if (selectedTime && pricing && selectedTourId) {
			const guestCount = getTotalGuestCount({
				selectionMap,
				tourSelectionMap,
				groupSize,
				tourGroupSize,
			});
			if (!guestCount) {
				dispatch(
					setBookingSlot({
						id: tgid,
						pricing,
						time: selectedTime,
						tourId: selectedTourId,
					}),
				);
			}
		}
	}, [
		selectedTime,
		pricing,
		dispatch,
		tgid,
		selectedTourId,
		groupSize,
		selectionMap,
		tourGroupSize,
		tourSelectionMap,
	]);

	const getBotttomSheetHeader = () => {
		return (
			<BottomSheetHeader
				$isPaxSelection={
					bookingStage === BOOKING_STAGES.PAX_SELECTION &&
					!isDefaultTime
				}
			>
				<div className='heading-wrapper'>
					<div
						onClick={() =>
							changeBookingState(BOOKING_STAGES.TIME_SELECTION)
						}
						className='arrow-container'
					>
						<BottomsheetBack />
					</div>

					<div className='content'>
						<h4>{tour?.tour?.variantName}</h4>
						<div className='selection'>
							<TicketIcon />
							<p>
								{formatDate(selectedDate, timeZone) +
									(bookingStage ===
									BOOKING_STAGES.PAX_SELECTION
										? ` ${
												strings.AT
										  } ${getHumanReadableTime(
												selectedTime,
										  )}`
										: '')}
							</p>
						</div>
					</div>
				</div>

				<div
					onClick={() => {
						changeBookingState(null);
					}}
					className='close-icon'
				>
					<CrossIconSvg
						fill={colors.GREY[66]}
						height={'14px'}
						width='14px'
					/>
				</div>
			</BottomSheetHeader>
		);
	};

	const closeSheet = useCallback(() => {
		trackEvent({
			eventName: 'Select Page Drawer Closed',
			drawerType:
				bookingStage === BOOKING_STAGES.PAX_SELECTION ? 'Pax' : 'Time',
		});
		changeBookingState(null);
	}, [changeBookingState, bookingStage]);

	return (
		<DraggableBottomSheet
			onCloseCompletion={() => {
				closeSheet();
			}}
			enableDrag={enableDrag}
			sheetHeight='90%'
			header={getBotttomSheetHeader()}
		>
			<ContentWrapper
				$isPaxSelection={bookingStage === BOOKING_STAGES.PAX_SELECTION}
			>
				<TimeListWrapper
					id='time-wrapper'
					$shortenHeight={selectedTime}
					ref={timeListRef}
				>
					<p className='pax-heading'>{strings.SELECT_TIME}</p>
					<TimeList
						disableDefaultSelection={true}
						id={tgid}
						tourId={tour.tourId}
						changeBookingStage={changeBookingState}
					/>
				</TimeListWrapper>
				<PaxListWrapper ref={paxListRef}>
					<Conditional
						if={
							selectedTime ||
							(selectionMap && Object?.keys(selectionMap)?.length)
						}
					>
						<SelectPaxScreenMobile
							// @ts-ignore
							disableBottomBar={true}
							showInFullPage={true}
						/>
					</Conditional>
				</PaxListWrapper>
			</ContentWrapper>
			<Conditional if={selectedTime}>
				<BottomBar
					id={tgid}
					show={!!selectedTourId}
					nextRoute={checkoutRoute}
					nextUrl={checkoutUrl}
					replaceUrl={true}
					instantCheckout={instantCheckout}
					error={paxError}
					drawerType={MWEB_DRAWER_TYPES.PAX_DRAWER}
					deactivateNextButton={
						getCustomerCount({ selectionMap, groupSize }) < 1
					}
					hideSelectionDetails={true}
					isOpenDated={isOpenDated}
					selectSubStage={BOOKING_FLOW_SUBSTAGE.PAX}
					comboUpsellRoute={comboUpsellRoute}
					comboUpsellUrl={comboUpsellUrl}
					tourId={selectedTourId}
					isPaxStage
				/>
			</Conditional>
		</DraggableBottomSheet>
	);
};
