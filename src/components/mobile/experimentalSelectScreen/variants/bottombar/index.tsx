import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Router from 'next/router';

import Button from '@headout/aer/src/atoms/Button';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { useLiveInventorySupport } from 'Hooks/useLiveInventorySupport';
import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import {
	getBookingFlowRoute,
	getBookingFlowUrl,
	getValidatedTourTime,
	isFlexiStart,
} from 'Utils/bookingFlowUtils';
import { getPriceProfile } from 'Utils/bookingUtils';
import { getCurrency, getPricePayable } from 'Utils/breakupUtils';
import { localDateTimeToDayJSDate } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { formatPrice } from 'Utils/gen';
import {
	getFirstAvailableTour,
	getOpenDatedValidity,
	hasMultipleAvailableVariants,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getCurrentCityTimeZone,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES, SELECT_PAGE } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_STAGES,
	PROFILE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { ButtonWrapper, PriceWrapper, StyledBottomBar } from './styles';

const BottomBar = ({
	error,
	show,
	id,
	nextUrl,
	nextRoute,
	instantCheckout,
	isOpenDated,
	tourId,
	isPaxStage = false,
	onNextClickHandler = () => {},
	subtitleTextOverride = null,
	containerClassName = '',
	hideSelectionDetails,
	isNewVariantCard,
	isDefaultTime,
}: any) => {
	const {
		isLiveInventoryCheckInProgress,
		requestLiveInventoryCheckByProduct,
		fetchNonCachedInventory,
		trackLiveInventoryEvent,
	} = useLiveInventorySupport({
		tourGroupId: Number(id),
	});

	const [showCard, setShowCard] = useState(false);

	const dispatch = useDispatch();
	const { changeBookingState, bookingStage } = useVariantCard();

	const booking = useSelector(state => getBooking(state, id));
	const pricing = useSelector(state => getPricing(state, id));
	const product = useSelector(state => getProduct(state, id));
	const breakup = useSelector(state => getBreakup(state, id));

	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile?.priceProfileType;

	const experienceTimeZone = useSelector(state =>
		getCurrentCityTimeZone(state),
	);

	const checkoutMetadata = useSelector(state =>
		getCheckoutMetadataById({ state, id }),
	);

	const onClick = async () => {
		let updatedNextRoute = nextRoute;
		let updatedNextUrl = nextUrl;
		const { liveInventoryCheck } = product;
		const { selectedDate, selectedTime, selectionMap, selectedVariantId } =
			booking;

		const hasSingleVariant = isSingleVariantProduct(product);
		const firstTour = getFirstAvailableTour({ pricing, selectedDate });

		const label =
			bookingStage === BOOKING_STAGES.PAX_SELECTION &&
			hideSelectionDetails
				? strings.COMBO_UPSELL.PROCEED_TO_CHECKOUT
				: strings.NEXT;

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: label,
			[ANALYTICS_PROPERTIES.DRAWER_TYPE]: bookingStage
				? bookingStage === BOOKING_STAGES.PAX_SELECTION
					? 'Pax'
					: 'Time'
				: 'Main',
		});

		if (isNewVariantCard) {
			if (isDefaultTime) changeBookingState(BOOKING_STAGES.PAX_SELECTION);
			else changeBookingState(BOOKING_STAGES.TIME_SELECTION);
			return;
		}

		if (!selectedTime) {
			changeBookingState(BOOKING_STAGES.TIME_SELECTION);
			return;
		}

		const isPaxNotSelected =
			profileType === PROFILE_TYPE.PER_PERSON
				? selectionMap && !Object?.keys(selectionMap)?.length
				: !booking?.groupSize;

		if (selectedTime && isPaxNotSelected) {
			changeBookingState(BOOKING_STAGES.PAX_SELECTION);
			return;
		}

		if (bookingStage === BOOKING_STAGES.TIME_SELECTION) {
			changeBookingState(BOOKING_STAGES.PAX_SELECTION);
			return;
		}

		if (isPaxStage && liveInventoryCheck) {
			const inventoryLocalTime = getValidatedTourTime({
				pricing,
				tourId,
				selectedDate,
				selectedTime,
			});
			const shouldUpdateInventory =
				await requestLiveInventoryCheckByProduct([
					{
						tourId,
						inventoryLocalDate: selectedDate,
						inventoryLocalTime,
						bookingFlowType: 'VARIANT',
						paxToCountMap: selectionMap,
					},
				]);

			onNextClickHandler?.(shouldUpdateInventory);

			if (shouldUpdateInventory) {
				fetchNonCachedInventory({
					selectedDate,
				});
				trackLiveInventoryEvent({
					tourId,
					variantId: hasSingleVariant
						? firstTour?.variantId
						: selectedVariantId,
				});

				if (!hasSingleVariant) {
					dispatch(
						setBookingTourId({
							id,
							tourId: null,
							defaultSelection: null,
						}),
					);

					dispatch(
						setBookingVariantId({
							id,
							variantId: null,
							defaultSelection: null,
						}),
					);
				}

				dispatch(
					setBookingTime({
						id,
						time: null,
						defaultSelection: null,
					}),
				);

				const selectStageRoute = getBookingFlowRoute({
					stage: BOOKING_FLOW_STAGE.SELECT,
					lang: Router.query.lang,
					date: selectedDate,
					whitelistedQueryparams: { showInventoryPopup: true },
				});

				const selectStageUrl = getBookingFlowUrl({
					id,
					stage: BOOKING_FLOW_STAGE.SELECT,
					lang: Router.query.lang,
					date: selectedDate,
					whitelistedQueryparams: { showInventoryPopup: true },
				});

				return Router.replace(selectStageRoute, selectStageUrl);
			}
		}

		if (error) {
			notify.show(error, 'error', 3000);
		} else if (updatedNextUrl) {
			Router.replace(updatedNextRoute, updatedNextUrl);
		} else {
			const stage = BOOKING_FLOW_STAGE.CHECKOUT;
			// @ts-expect-error TS(2345): Argument of type '{ id: any; stage: string; }' is ... Remove this comment to see the full error message
			Router.replace({ id, stage });
		}
	};

	const getTourFromTourId = useCallback(
		(tourId: any) => pricing?.tourMap?.[String(tourId)]?.[0],
		[pricing],
	);

	const getSubtitleText = useCallback(() => {
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (isOpenDated) {
			return getOpenDatedValidity({
				checkoutMetadata,
				experienceTimeZone,
				selectedTourId,
			});
		}
		if (!selectedDate || !selectedTourId) {
			return '--:-- --';
		}
		const isFlexStart = isFlexiStart(getTourFromTourId(selectedTourId));
		const hasSingleVariant = !hasMultipleAvailableVariants(product);

		if (!isFlexStart) {
			const localDateTime = localDateTimeToDayJSDate(
				selectedDate,
				`${selectedTime || ''}`,
			);
			if (selectedTime) {
				const formatString = hasSingleVariant ? 'LT' : 'ddd, MMM D, LT';
				return localDateTime.format(formatString);
			} else {
				const formatString = hasSingleVariant ? 'LT' : 'ddd, MMM D';
				return localDateTime.format(formatString);
			}
		}

		const localDate = localDateTimeToDayJSDate(selectedDate);
		return !hasSingleVariant && localDate.format('ddd, MMM D');
	}, [
		booking,
		isOpenDated,
		checkoutMetadata,
		experienceTimeZone,
		getTourFromTourId,
		product,
	]);

	const getTitleText = useCallback(() => {
		const { selectedDate, selectedTourId } = booking;
		if (!selectedTourId) {
			return null;
		}
		if (!hasMultipleAvailableVariants(product)) {
			return selectedDate && !instantCheckout
				? dayjs(selectedDate).format('ddd, MMM D, YYYY')
				: null;
		}
		return getTourFromTourId(selectedTourId)?.variantName;
	}, [booking, instantCheckout, product, getTourFromTourId]);

	useEffect(() => {
		if (!hideSelectionDetails) {
			setTimeout(() => {
				setShowCard(true);
			}, 100);
		} else {
			if (booking?.selectedTime)
				setTimeout(() => {
					setShowCard(true);
				}, 500);
		}
	}, [booking.selectedTime, hideSelectionDetails]);

	const pricePayable = getPricePayable(breakup);
	const currency = getCurrency(breakup);
	const priceAsString = formatPrice(pricePayable, currency);

	return (
		<StyledBottomBar
			className={`bottom-bar ${
				show ? 'bottom-bar-show' : ''
			} ${containerClassName}`}
			$hideSelectionDetails={hideSelectionDetails}
			$isExperimentalCard={booking?.isExperimentalFlow}
			$showCard={showCard}
		>
			<Conditional
				if={
					priceAsString &&
					hideSelectionDetails &&
					bookingStage === BOOKING_STAGES.PAX_SELECTION
				}
			>
				<PriceWrapper>
					<div className='payable-title'>
						{strings.CP_TOTAL_PAYABLE}
					</div>
					<div className='payable-value'>{priceAsString}</div>
				</PriceWrapper>
			</Conditional>
			<Conditional if={!hideSelectionDetails}>
				<div className='info'>
					<Conditional if={!isOpenDated}>
						<LSpan className='tour'>{getTitleText()}</LSpan>
					</Conditional>

					<Conditional if={!instantCheckout}>
						<LSpan className='date-time block'>
							{subtitleTextOverride ?? getSubtitleText()}
						</LSpan>
					</Conditional>
				</div>
			</Conditional>
			<ButtonWrapper
				$isExperimentalCard={booking?.isExperimentalFlow}
				$hideSelectionDetails={hideSelectionDetails}
			>
				<Button
					size='medium'
					color='purps'
					variant='primary'
					onClick={onClick}
					text={
						bookingStage === BOOKING_STAGES.PAX_SELECTION &&
						hideSelectionDetails
							? strings.COMBO_UPSELL.PROCEED_TO_CHECKOUT
							: strings.NEXT
					}
					disabled={false}
					isLoading={isLiveInventoryCheckInProgress}
				/>
			</ButtonWrapper>
		</StyledBottomBar>
	);
};

export default BottomBar;
