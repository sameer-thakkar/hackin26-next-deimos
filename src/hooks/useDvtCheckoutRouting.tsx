import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	getCurrentBookingStage,
	getDefaultPaxTypeMap,
	getFirstSlotForSelectedTour,
	getValidatedTourTime,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { getPriceProfile } from 'Utils/bookingUtils';
import { isSingleVariantProduct } from 'Utils/productUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter, removePageQuery } from 'Utils/urlUtils';

import {
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	FLEXIBLE_START_TIME,
	QUERY_PARAM,
} from 'Constants/constants';

import { useLiveInventorySupport } from './useLiveInventorySupport';
import { useVariantDescriptors } from './useVariantDescriptors';

export const useDvtCheckoutRouting = ({
	id,
	scrollToTour,
	setShouldShowErrorWhenNoSelection,
	toggleHighlightTimeSelection,
}: {
	id: string;
	scrollToTour: () => void;
	setShouldShowErrorWhenNoSelection: (value: boolean) => void;
	toggleHighlightTimeSelection: (value: boolean) => void;
}) => {
	const router = useRouter();
	const dispatch = useDispatch();

	const [showLiveInventoryPopup, toggleLiveInventoryPopup] = useState(false);

	const languageCode = useSelector(state => getCurrentLanguageCode(state));
	const booking = useSelector(state => getBooking(state, id));
	const product = useSelector(state => getProduct(state, id));
	const pricing = useSelector(state => getPricing(state, id));

	const { couponCode } = router.query;
	const { selectedDate, selectedTime, selectedTourId, selectedVariantId } =
		booking;

	const { trackingProperties } = useVariantDescriptors({
		tourId: selectedTourId,
	});

	const {
		requestLiveInventoryCheckByProduct,
		fetchNonCachedInventory,
		trackLiveInventoryEvent,
		isLiveInventoryCheckInProgress,
	} = useLiveInventorySupport({
		tourGroupId: Number(router.query.id),
	});

	const onLiveInventoryModalClose = () => {
		window?.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
		toggleLiveInventoryPopup(false);
	};

	const getBookButtonLabel = () => {
		if (!selectedTourId) return 'Select an option';
		if (!selectedTime) return 'Select time';
		return 'Next';
	};

	const onCheckoutClick = async (from: string) => {
		const { liveInventoryCheck } = product;
		const { query, pathname, asPath } = router;

		trackEvent({
			eventName: 'Select Page CTA Clicked',
			label: getBookButtonLabel(),
			from,
			...trackingProperties,
		});

		if (!selectedTourId) {
			scrollToTour();
			setShouldShowErrorWhenNoSelection(true);
			return;
		}

		if (
			!selectedTime ||
			!validateTimeSelection(pricing, selectedDate, selectedTime)
		) {
			const timeList = document.getElementById(
				'select-time-list-wrapper',
			);
			if (timeList) {
				timeList.scrollIntoView({
					behavior: 'smooth',
					block: 'center',
				});
			}
			toggleHighlightTimeSelection(true);
			return;
		}

		if (liveInventoryCheck) {
			const priceProfile = getPriceProfile(pricing, booking);
			const paxToCountMap = getDefaultPaxTypeMap(priceProfile);
			const inventoryLocalTime = getValidatedTourTime({
				pricing,
				tourId: selectedTourId,
				selectedDate,
				selectedTime,
			});

			const shouldUpdateInventory =
				await requestLiveInventoryCheckByProduct([
					{
						tourId: selectedTourId,
						inventoryLocalDate: selectedDate,
						inventoryLocalTime,
						bookingFlowType: 'VARIANT',
						paxToCountMap,
					},
				]);

			if (shouldUpdateInventory) {
				const hasSingleVariant = isSingleVariantProduct(product);
				toggleLiveInventoryPopup(true);
				trackLiveInventoryEvent({
					tourId: selectedTourId,
					variantId: selectedVariantId,
				});

				if (!hasSingleVariant) {
					dispatch(
						setBookingTourId({
							id: query.id,
							tourId: null,
							defaultSelection: null,
						}),
					);

					removePageQuery(QUERY_PARAM.TOUR_ID);

					dispatch(
						setBookingVariantId({
							id: query.id,
							variantId: null,
							defaultSelection: null,
						}),
					);
					removePageQuery(QUERY_PARAM.VARIANT_ID);
				}

				dispatch(
					setBookingTime({
						id,
						time: null,
						defaultSelection: null,
					}),
				);
				removePageQuery(QUERY_PARAM.TIME);

				return fetchNonCachedInventory({ selectedDate });
			}
		}

		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const currentStage = getCurrentBookingStage(location);
		const stage =
			currentStage === BOOKING_FLOW_STAGE.SEATMAP_SELECT
				? BOOKING_FLOW_STAGE.SEATMAP_VARIANT
				: BOOKING_FLOW_STAGE.CHECKOUT;

		if (selectedTime === FLEXIBLE_START_TIME) {
			const { startTime } = getFirstSlotForSelectedTour({
				pricing,
				selectedDate,
				tourId: selectedTourId,
			});

			dispatch(
				setBookingSlot({
					id,
					time: startTime,
					pricing,
					tourId: parseInt(selectedTourId),
					retainSelectionMap: false,
				}),
			);

			dispatch(
				setBookingTourId(
					{
						id,
						tourId: parseInt(selectedTourId),
						defaultSelection: true,
					},
					false,
				),
			);
		} else {
			dispatch(
				setBookingSlot({
					id,
					time: selectedTime,
					pricing,
					tourId: parseInt(selectedTourId),
					retainSelectionMap: false,
				}),
			);
			dispatch(
				setBookingTourId(
					{
						id,
						tourId: parseInt(selectedTourId),
						defaultSelection: true,
					},
					false,
				),
			);
		}

		dispatch(
			setBookingVariantId({
				id,
				variantId: parseInt(selectedVariantId),
				defaultSelection: true,
			}),
		);

		bookingFlowPush({
			id,
			lang: languageCode,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
		});
	};

	return {
		onCheckoutClick,
		showLiveInventoryPopup,
		isLiveInventoryCheckInProgress,
		onLiveInventoryModalClose,
	};
};
