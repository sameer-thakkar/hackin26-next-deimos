import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import TimeList from 'Containers/mobile/timeList';

import Conditional from 'Components/common/conditional';
import { DraggableBottomSheet } from 'Components/common/draggableBottomSheet.tsx';

import { BottomsheetBack } from 'Assets/svg/bottomsheetBack';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import {
	getBookingFlowRoute,
	getBookingFlowUrl,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getCustomerCount, getTotalGuestCount } from 'Utils/bookingUtils';
import { getCurrency } from 'Utils/breakupUtils';
import { getCartExperimentName } from 'Utils/crossSell/baseUtils';
import {
	getBooking,
	getBreakup,
	getCurrentLanguageCode,
	getGroupSize,
	getPricing,
	getProduct,
	getProductFeatureFlags,
} from 'Utils/stateUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

import { setBookingSlot } from 'Actions/booking';

import { ANALYTICS_PROPERTIES, SELECT_PAGE } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_STAGES,
	MWEB_DRAWER_TYPES,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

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

type TTimePaxBottomSheetProps = {
	tour: any;
	tgid: string | number;
	isRouteToRecommendationsPage?: boolean;
};

export const TimePaxBottomSheet = ({
	tour,
	tgid,
	isRouteToRecommendationsPage,
}: TTimePaxBottomSheetProps) => {
	const [enableDrag, toggleDrag] = useState(true);
	const { bookingStage, changeBookingState, isDefaultTime, isInfoOpen } =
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
						? MWEB_DRAWER_TYPES.PAX_DRAWER
						: MWEB_DRAWER_TYPES.TIME_DRAWER,
			});
	}, [bookingStage]);

	const {
		booking,
		product,
		lang,
		groupSize,
		pricing,
		currencyCode,
		productFeatureFlags,
	} = useSelector(state => ({
		product: getProduct(state, tgid),
		lang: getCurrentLanguageCode(state),
		groupSize: getGroupSize(state, tgid),
		booking: getBooking(state, tgid),
		pricing: getPricing(state, tgid),
		currencyCode: getCurrency(getBreakup(state))?.code,
		productFeatureFlags: getProductFeatureFlags(state, tgid),
	}));

	const { crossSellEnabled, addOnEnabled } = productFeatureFlags ?? {};

	const {
		selectedDate,
		selectionMap,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		instantCheckout,
		tourSelectionMap,
		tourGroupSize,
	} = booking;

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
				couponCode: null,
				currencyCode,
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				...(isRouteToRecommendationsPage ? { id: tgid } : {}),
				...(isRouteToRecommendationsPage && addOnEnabled
					? { isAddOnFlow: true }
					: {}),
			}),
		[
			lang,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			currencyCode,
			selectionMap,
			groupSize,
			isRouteToRecommendationsPage,
			tgid,
			addOnEnabled,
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
				couponCode: null,
				currencyCode,
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				...(isRouteToRecommendationsPage && addOnEnabled
					? { isAddOnFlow: true }
					: {}),
			}),
		[
			tgid,
			lang,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			currencyCode,
			selectionMap,
			groupSize,
			isRouteToRecommendationsPage,
			addOnEnabled,
		],
	);

	const nextRoute = getNextRoute(
		isRouteToRecommendationsPage
			? BOOKING_FLOW_STAGE.RECOMMENDATIONS
			: BOOKING_FLOW_STAGE.CHECKOUT,
	);
	const nextUrl = getNextUrl(
		isRouteToRecommendationsPage
			? BOOKING_FLOW_STAGE.RECOMMENDATIONS
			: BOOKING_FLOW_STAGE.CHECKOUT,
	);
	const comboUpsellRoute = getNextRoute(BOOKING_FLOW_STAGE.COMBO_UPSELL);
	const comboUpsellUrl = getNextUrl(BOOKING_FLOW_STAGE.COMBO_UPSELL);
	const isOpenDated = isTourGroupOpenDated(product);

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
					<Conditional
						if={
							!isDefaultTime &&
							bookingStage === BOOKING_STAGES.PAX_SELECTION
						}
					>
						<div
							onClick={() => {
								changeBookingState(
									BOOKING_STAGES.TIME_SELECTION,
								);
								trackEvent({
									eventName:
										'Back Button On Pax Drawer Clicked',
								});
							}}
							className='arrow-container'
						>
							<BottomsheetBack />
						</div>
					</Conditional>

					<div className='content'>
						<div>
							{bookingStage === BOOKING_STAGES.PAX_SELECTION
								? strings.NEW_SELECT_PAGE.SELECT_PAX
								: strings.SELECT_TIME}
						</div>
					</div>
				</div>
			</BottomSheetHeader>
		);
	};

	const trackCartPageExperiment = () => {
		if (!crossSellEnabled && !addOnEnabled) return;

		const experimentName = getCartExperimentName(
			crossSellEnabled,
			addOnEnabled,
		);

		trackEvent({
			eventName: SELECT_PAGE.EXPERIMENT_VIEWED,
			[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]: experimentName,
			[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
				isRouteToRecommendationsPage
					? VARIANTS.TREATMENT
					: VARIANTS.CONTROL,
		});
	};

	const closeSheet = useCallback(() => {
		trackEvent({
			eventName: 'Select Page Drawer Closed',
			'Drawer Type':
				bookingStage === BOOKING_STAGES.PAX_SELECTION
					? MWEB_DRAWER_TYPES.PAX_DRAWER
					: MWEB_DRAWER_TYPES.TIME_DRAWER,
		});
		changeBookingState(null);
	}, [changeBookingState, bookingStage]);

	return (
		<DraggableBottomSheet
			onCloseCompletion={() => {
				closeSheet();
			}}
			enableDrag={enableDrag}
			sheetHeight='85%'
			header={getBotttomSheetHeader()}
		>
			<ContentWrapper
				$isPaxSelection={bookingStage === BOOKING_STAGES.PAX_SELECTION}
				$isInfoOpen={isInfoOpen}
			>
				<TimeListWrapper
					id='time-wrapper'
					$shortenHeight={selectedTime}
					ref={timeListRef}
				>
					<TimeList
						disableDefaultSelection={true}
						id={tgid as string}
						tourId={tour.tourId}
						changeBookingStage={changeBookingState}
					/>
				</TimeListWrapper>
				<PaxListWrapper ref={paxListRef}>
					<Conditional
						if={
							selectedTime &&
							selectionMap &&
							getTotalGuestCount(booking)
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
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					replaceUrl={true}
					instantCheckout={instantCheckout}
					error={paxError}
					drawerType={MWEB_DRAWER_TYPES.PAX_DRAWER}
					deactivateNextButton={
						getCustomerCount({ selectionMap, groupSize }) < 1
					}
					hideSelectionDetails={false}
					isOpenDated={isOpenDated}
					selectSubStage={BOOKING_FLOW_SUBSTAGE.PAX}
					comboUpsellRoute={comboUpsellRoute}
					comboUpsellUrl={comboUpsellUrl}
					tourId={selectedTourId}
					isInBottomsheet
					isPaxStage
					onTrackNextClicked={trackCartPageExperiment}
				/>
			</Conditional>
		</DraggableBottomSheet>
	);
};
