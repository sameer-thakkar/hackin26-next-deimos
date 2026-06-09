import React, { useCallback, useEffect, useState } from 'react';
import Router from 'next/router';
import { getCurrentCityTimeZone } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import Button from '@headout/aer/src/atoms/Button';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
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
import { localDateTimeToDayJSDate } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import {
	getFirstAvailableTour,
	getOpenDatedValidity,
	hasMultipleAvailableVariants,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getCheckoutMetadataById,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES, SELECT_PAGE } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_STAGES,
	MWEB_DRAWER_TYPES,
	PROFILE_TYPE,
} from 'Constants/constants';

import { ButtonWrapper, StyledBottomBar } from './styles';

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
	isInBottomsheet,
	onTrackNextClicked,
}: any) => {
	const intl = useIntlAdapter();
	const {
		isLiveInventoryCheckInProgress,
		requestLiveInventoryCheckByProduct,
		fetchNonCachedInventory,
		trackLiveInventoryEvent,
	} = useLiveInventorySupport({
		tourGroupId: Number(id),
	});

	const [showCard, setShowCard] = useState(false);

	const dispatch = useAppDispatch();
	const { changeBookingState, bookingStage } = useVariantCard();

	const booking = useAppSelector(state => getBooking(state, id));
	const pricing = useAppSelector(state => getPricing(state, id));
	const product = useAppSelector(state => getProduct(state, id));

	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile?.priceProfileType;

	const experienceTimeZone = useZStore(getCurrentCityTimeZone);

	const checkoutMetadata = useAppSelector(state =>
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

		if (isPaxStage && onTrackNextClicked) {
			onTrackNextClicked();
		}

		const label =
			bookingStage === BOOKING_STAGES.PAX_SELECTION &&
			hideSelectionDetails
				? intl.t('COMBO_UPSELL.PROCEED_TO_CHECKOUT')
				: intl.t('NEXT');

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: label,
			[ANALYTICS_PROPERTIES.DRAWER_TYPE]: bookingStage
				? bookingStage === BOOKING_STAGES.PAX_SELECTION
					? MWEB_DRAWER_TYPES.PAX_DRAWER
					: MWEB_DRAWER_TYPES.TIME_DRAWER
				: MWEB_DRAWER_TYPES.MAIN_DRAWER,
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
			notify.show({
				text: error,
				type: 'error',
				timeout: 3000,
			});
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
				intl,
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
		let timeoutId: NodeJS.Timeout;

		if (!hideSelectionDetails) {
			timeoutId = setTimeout(
				() => {
					setShowCard(true);
				},
				isInBottomsheet ? 300 : 650,
			);
		} else {
			if (booking?.selectedTime) {
				setShowCard(true);
			}
		}

		return () => {
			if (timeoutId) {
				clearTimeout(timeoutId);
			}
		};
	}, [booking.selectedTime, hideSelectionDetails]);

	useEffect(() => {
		if (isInBottomsheet) {
			setShowCard(false);
			setTimeout(() => {
				setShowCard(true);
			}, 400);
		}
	}, [bookingStage]);

	return (
		<StyledBottomBar
			className={`bottom-bar ${
				show ? 'bottom-bar-show' : ''
			} ${containerClassName}`}
			$hideSelectionDetails={hideSelectionDetails}
			$isExperimentalCard={booking?.isExperimentalFlow}
			$showCard={showCard}
		>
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
					text={intl.t('NEXT')}
					disabled={false}
					isLoading={isLiveInventoryCheckInProgress}
					data-qa-marker='bottombar-next-button'
					data-qa-id='bottombar-next-button'
				/>
			</ButtonWrapper>
		</StyledBottomBar>
	);
};

export default BottomBar;
