import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Router from 'next/router';

import Calendar from 'Containers/common/calendar';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';

import {
	getCommonUpsellAnalyticsProperties,
	trackEvent,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookingFlowRoutes,
	isFlexiTour,
} from 'Utils/bookingFlowUtils';
import { computeDaysTillExperienceWithTime } from 'Utils/dateUtils';
import { debounce } from 'Utils/gen';
import { getDateWeekRange } from 'Utils/pricingUtils';
import { getTourCityCode } from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getCitiesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getFirstAvailableDateForAllTours,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getQueryObjectFromUrl, replacePageQuery } from 'Utils/urlUtils';

import { fetchBreakup } from 'Thunks/breakup';
import { fetchCalendarInventories } from 'Thunks/calendar';
import { fetchPricingForRange } from 'Thunks/pricing';
import { fetchProduct } from 'Thunks/product';
import {
	resetBookingStore,
	setBookingVariantId,
	setTourDate,
	setTourPeople,
	setTourTime,
} from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	COMBO_UPSELL_NON_FEE_TGIDS,
	FLEXIBLE_START_TIME,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import BreakupDrawer from './breakupDrawer';
import UpsellBottomBar from './comboUpsellbottomBar';
import type { MComboUpsell } from './interfaces';
import PaxSelectionBottomDrawer from './paxSelectionDrawer';
import UpsellProductCard from './productCard';
import TimeSelectionBottomDrawer from './timeSelectionDrawer';

interface IUpsellProductCardWrapper {
	amTourGroupCardDetails: MComboUpsell.IAmtourGroupCard;
	comboDetails: MComboUpsell.IComboDetails;
	initialTourGroupId: string;
	onMoreDetailsClicked: (id: number) => void;
	onProductSelection: (tgid: number) => void;
	onProductUnselection: () => void;
	productIndex: number;
	recommendedProductsCount: number;
	selectedCardId: number | null;
}

const UpsellProductCardWrapper = ({
	amTourGroupCardDetails,
	comboDetails,
	initialTourGroupId,
	onMoreDetailsClicked,
	onProductSelection,
	onProductUnselection,
	productIndex,
	recommendedProductsCount,
	selectedCardId,
}: IUpsellProductCardWrapper) => {
	const {
		averageRating,
		id: upsellProductTourGroupId,
		imageUrl,
		listingPrice,
		name: productName,
		ratingCount,
	} = amTourGroupCardDetails;
	const {
		comboDiscount,
		comboTourGroupId,
		productTourId: upsellProductTourId,
	} = comboDetails;

	const [defaultSelectedDate, setDefaultSelectedDate] = useState<string>('');
	const [isDateSelectionDrawerOpen, setIsDateSelectionDrawerOpen] =
		useState<boolean>(false);
	const [isTimeSelectionDrawerOpen, setIsTimeSelectionDrawerOpen] =
		useState<boolean>(false);
	const [isPaxSelectionDrawerOpen, setIsPaxSelectionDrawerOpen] =
		useState<boolean>(false);
	const [isBreakupDrawerOpen, setIsBreakupDrawerOpen] =
		useState<boolean>(false);
	const [hasFlexiStartTime, setHasFlexiStartTime] = useState<boolean>(false);

	const transferPrevSelectionToComboSelection = ({
		tourId,
		date,
		time,
		selectionMap,
		comboTourGroupId,
		groupSize,
	}: {
		tourId: number;
		date: string;
		time: string;
		selectionMap: any;
		groupSize: string;
		comboTourGroupId: number;
	}) => {
		dispatch(
			setTourDate({
				date,
				defaultSelection: false,
				id: comboTourGroupId,
				tourId,
			}),
		);
		dispatch(
			setTourTime({
				defaultSelection: false,
				id: comboTourGroupId,
				time,
				tourId,
			}),
		);
		dispatch(
			setTourPeople({
				id: comboTourGroupId,
				pricing,
				tourId,
				people: {
					selectionMap,
					groupSize: groupSize,
				},
			}),
		);
	};

	const updateComboVariantId = ({
		comboTourGroupId,
		variantId,
	}: {
		comboTourGroupId: number;
		variantId: string | number;
	}) => {
		dispatch(
			setBookingVariantId({
				id: comboTourGroupId,
				variantId,
				defaultSelection: false,
			}),
		);
	};

	const dispatch = useDispatch();
	const {
		citiesMap,
		comboBookingDetails,
		comboProductDetails,
		currency,
		inventoryData,
		lang,
		originalBookingDeatils,
		pricing,
		product,
		tourFirstAvailabilityDateMap,
	}: any = useSelector(state => {
		return {
			citiesMap: getCitiesMap(state),
			comboBookingDetails: getBooking(state, comboTourGroupId),
			comboProductDetails: getProduct(state, comboTourGroupId),
			currency: getCurrentCurrency(state) || 'USD',
			inventoryData: getCalendarInventories(
				state,
				comboTourGroupId,
				upsellProductTourId,
			),
			lang: getCurrentLanguageCode(state),
			originalBookingDeatils: getBooking(state, initialTourGroupId),
			pricing: getPricing(state, comboTourGroupId),
			product: getProduct(state, comboTourGroupId),
			tourFirstAvailabilityDateMap:
				getFirstAvailableDateForAllTours(state),
			// isBreakupFetching: is
		};
	});

	const isCardSelected = selectedCardId === upsellProductTourGroupId;
	const { comboSelections } = comboBookingDetails ?? {};
	const comboSelectionByTourId = comboSelections?.[upsellProductTourId];
	const { selectedTourDate, selectedTourTime, tourSelectionMap } =
		comboSelectionByTourId ?? {};

	/**
	 * Sets up a booking store for storing all the upcoming booking details
	 */
	useEffect(() => {
		const isComboBookingObjectUnavailable =
			Object.keys(comboBookingDetails ?? {})?.length === 0;
		if (isCardSelected && isComboBookingObjectUnavailable) {
			replacePageQuery({}, false, {});
			dispatch(resetBookingStore({ id: comboTourGroupId }));
		}
	}, [
		comboBookingDetails,
		comboTourGroupId,
		dispatch,
		isCardSelected,
		upsellProductTourId,
	]);

	/**
	 * Fetches combo product details
	 */
	useEffect(() => {
		if (isCardSelected && !comboProductDetails && comboTourGroupId) {
			dispatch(
				fetchProduct({
					id: comboTourGroupId,
					lang: lang ?? 'en',
					message: `combo upsell - client - ${window?.location?.href}`,
				}),
			);
		}
	}, [
		comboProductDetails,
		comboTourGroupId,
		dispatch,
		isCardSelected,
		lang,
		upsellProductTourId,
	]);

	/**
	 * Fetches calendar inventories
	 * 1st call - TGID-wise calendar invs
	 * 2nd call - TID-wise calendar invs call
	 * This has to be done twice because we need this data both TGID and TID level
	 */
	useEffect(() => {
		const fetchCalendarInvsData = () => {
			if (
				isCardSelected &&
				!inventoryData &&
				comboTourGroupId &&
				upsellProductTourId
			) {
				Promise.all([
					dispatch(
						fetchCalendarInventories({ id: comboTourGroupId }),
					),
					dispatch(
						fetchCalendarInventories({
							id: comboTourGroupId,
							tourId: upsellProductTourId,
						}),
					),
				]);
			}
		};

		fetchCalendarInvsData();
	}, [
		comboTourGroupId,
		dispatch,
		inventoryData,
		isCardSelected,
		lang,
		upsellProductTourId,
	]);

	/**
	 * Selects and sets a default booking date
	 */
	useEffect(() => {
		if (
			isCardSelected &&
			tourFirstAvailabilityDateMap &&
			!defaultSelectedDate
		) {
			setDefaultSelectedDate(
				tourFirstAvailabilityDateMap?.[upsellProductTourId],
			);
		}
	}, [
		defaultSelectedDate,
		isCardSelected,
		upsellProductTourId,
		tourFirstAvailabilityDateMap,
	]);

	/**
	 * Fetch pricing for the defaultSelectedDate
	 */
	useEffect(() => {
		if (true && defaultSelectedDate && comboProductDetails) {
			if (!pricing) {
				const dateRange = getDateWeekRange({
					selectedDate: defaultSelectedDate,
				});

				dispatch(
					fetchPricingForRange({
						productId: comboTourGroupId,
						lang: lang,
						selectedDate: defaultSelectedDate,
						flushExistingInventories: true,
						...dateRange,
					}),
				);
			} else {
				const { tourMap } = pricing;
				setHasFlexiStartTime(isFlexiTour(tourMap, upsellProductTourId));
			}
		}
	}, [
		comboProductDetails,
		comboTourGroupId,
		defaultSelectedDate,
		dispatch,
		isCardSelected,
		lang,
		pricing,
		upsellProductTourId,
	]);

	/**
	 * Tranfer details from prev selection to combo selection
	 * Keeping in comboBooking too so that we know that booking store for the same is ready
	 */
	useEffect(() => {
		if (isCardSelected && comboBookingDetails && originalBookingDeatils) {
			if (pricing) {
				const {
					groupSize,
					selectedDate: prevStepSelectedDate,
					selectedTime: prevStepSelectedTime,
					selectionMap: prevStepSelectionMap,
					selectedTourId: prevTourId,
				} = originalBookingDeatils;

				// const prevStepSelectionByTourId = comboSelections?.[prevTourId];
				replacePageQuery({}, false, {});
				transferPrevSelectionToComboSelection({
					tourId: prevTourId,
					date: prevStepSelectedDate,
					time: prevStepSelectedTime,
					selectionMap: prevStepSelectionMap,
					groupSize,
					comboTourGroupId,
				});
				updateComboVariantId({
					comboTourGroupId,
					variantId: pricing?.variantIds?.[0],
				});
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		// comboSelections,
		comboTourGroupId,
		defaultSelectedDate,
		dispatch,
		isCardSelected,
		originalBookingDeatils,
		pricing,
		upsellProductTourId,
	]);

	/**
	 * Refetching the inventory if it is not present
	 */
	useEffect(() => {
		if (isCardSelected && selectedTourDate) {
			const { inventoryMapByTourDate, sortedInventoryDates } =
				pricing ?? {};

			const isInventoryAvailable =
				inventoryMapByTourDate?.[upsellProductTourId]?.[
					selectedTourDate
				];

			if (!isInventoryAvailable) {
				const dateRange = getDateWeekRange({
					selectedDate: selectedTourDate,
					sortedInventoryDates,
				});

				dispatch(
					fetchPricingForRange({
						productId: comboTourGroupId,
						lang: lang,
						selectedDate: selectedTourDate,
						shouldSkipEarlyReturn: true,
						...dateRange,
					}),
				);
			} else {
				const { tourMap } = pricing;
				setHasFlexiStartTime(isFlexiTour(tourMap, upsellProductTourId));
			}
		}
	}, [
		comboTourGroupId,
		dispatch,
		isCardSelected,
		lang,
		pricing,
		upsellProductTourId,
		selectedTourDate,
	]);

	useEffect(() => {
		if (selectedTourDate && pricing && upsellProductTourId) {
			if (hasFlexiStartTime) {
				dispatch(
					setTourTime({
						id: comboTourGroupId,
						time: FLEXIBLE_START_TIME,
						tourId: upsellProductTourId,
						defaultSelection: true,
					}),
				);
			} else {
				dispatch(
					setTourTime({
						id: comboTourGroupId,
						time: null,
						tourId: upsellProductTourId,
						defaultSelection: true,
					}),
				);
			}
		}
	}, [
		pricing,
		upsellProductTourId,
		selectedTourDate,
		hasFlexiStartTime,
		dispatch,
		comboTourGroupId,
	]);

	useEffect(() => {
		const { tourMap } = pricing || {};
		setHasFlexiStartTime(
			Boolean(isFlexiTour(tourMap, upsellProductTourId)),
		);
	}, [pricing, upsellProductTourId]);

	useEffect(() => {
		if (
			pricing &&
			selectedTourDate &&
			selectedTourTime &&
			tourSelectionMap
		) {
			/**
			 * Debounced breakup api call
			 */
			const debouncedDispatch = debounce(() => {
				dispatch(
					fetchBreakup({
						id: comboTourGroupId,
						pricing,
						booking: comboBookingDetails,
					}),
				);
			}, 500);

			debouncedDispatch();

			return () => {
				debouncedDispatch.cancel();
			};
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		dispatch,
		pricing,
		selectedTourDate,
		selectedTourTime,
		tourSelectionMap,
	]);

	const onProductCardClick = () => {
		if (isCardSelected) {
			onProductUnselection();
		} else {
			onProductSelection(upsellProductTourGroupId);
		}
	};

	const onMoreDetailsCTAClicked = () => {
		onMoreDetailsClicked(upsellProductTourGroupId);

		trackEvent({
			eventName: ANALYTICS_EVENTS.COMBO_UPSELL.CTA_CLICKED,
			...getCommonUpsellAnalyticsProperties(
				{
					comboTourGroupId,
					averageRating,
					ratingCount,
					recommendedProductsCount,
					productIndex,
					currency,
					finalPrice: listingPrice?.finalPrice,
					comboDiscount,
				},
				{
					[ANALYTICS_PROPERTIES.COMBO_UPSELL.CTA_TYPE]:
						'More Details',
				},
			),
		});
	};

	const onDateSelection = ({
		id,
		date,
		tourId,
	}: {
		id: number;
		date: string;
		tourId: number;
	}) => {
		if (id && date && tourId) {
			dispatch(
				setTourDate({
					id,
					date,
					tourId,
					defaultSelection: false,
				}),
			);
		}
	};

	const trackDateSelected = (..._args: any) => {};

	const onDateSelectionDrawerOpen = () => {
		setIsDateSelectionDrawerOpen(true);

		trackEvent({
			eventName: ANALYTICS_EVENTS.COMBO_UPSELL.DROPDOWN_CLICKED,
			...getCommonUpsellAnalyticsProperties(
				{
					comboTourGroupId,
					averageRating,
					ratingCount,
					recommendedProductsCount,
					productIndex,
					currency,
					finalPrice: listingPrice?.finalPrice,
					comboDiscount,
				},
				{
					[ANALYTICS_PROPERTIES.COMBO_UPSELL.DROPDOWN_TYPE]: 'Date',
				},
			),
		});
	};

	const onDateSelectionDrawerClose = () => {
		setIsDateSelectionDrawerOpen(false);
	};

	const onTimeSlotSelection = ({
		selectedTimeKey,
		changeQuery,
		defaultSelection = false,
	}: {
		selectedTimeKey: string;
		changeQuery: boolean;
		defaultSelection: string | boolean;
	}) => {
		if (
			selectedTimeKey &&
			pricing &&
			upsellProductTourId &&
			comboTourGroupId
		) {
			dispatch(
				setTourTime(
					{
						id: comboTourGroupId,
						tourId: upsellProductTourId,
						time: selectedTimeKey,
						defaultSelection,
					},
					changeQuery,
				),
			);

			const timeZone =
				citiesMap?.[getTourCityCode(comboProductDetails)]?.timeZone;

			trackEvent({
				eventName: 'Experience Time Selected',
				'Experience Time': selectedTimeKey,
				[ANALYTICS_PROPERTIES.NO_OF_TOURS]: 2,
				[ANALYTICS_PROPERTIES.TGID]: comboTourGroupId,
				[ANALYTICS_PROPERTIES.TID]: upsellProductTourId,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]: defaultSelection
					? 'Automatic'
					: 'User',
				[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]:
					computeDaysTillExperienceWithTime({
						experienceDate: selectedTourDate,
						experienceTime: selectedTimeKey,
						timeZone,
					}),
			});
		}
	};

	const onTimeSelectionDrawerOpen = () => {
		setIsTimeSelectionDrawerOpen(true);

		trackEvent({
			eventName: ANALYTICS_EVENTS.COMBO_UPSELL.DROPDOWN_CLICKED,
			...getCommonUpsellAnalyticsProperties(
				{
					comboTourGroupId,
					averageRating,
					ratingCount,
					recommendedProductsCount,
					productIndex,
					currency,
					finalPrice: listingPrice?.finalPrice,
					comboDiscount,
				},
				{
					[ANALYTICS_PROPERTIES.COMBO_UPSELL.DROPDOWN_TYPE]: 'Time',
				},
			),
		});
	};

	const onTimeSelectionDrawerClose = () => {
		setIsTimeSelectionDrawerOpen(false);

		trackEvent({
			eventName: ANALYTICS_EVENTS.COMBO_UPSELL.CTA_CLICKED,
			...getCommonUpsellAnalyticsProperties(
				{
					comboTourGroupId,
					averageRating,
					ratingCount,
					recommendedProductsCount,
					productIndex,
					currency,
					finalPrice: listingPrice?.finalPrice,
					comboDiscount,
				},
				{
					[ANALYTICS_PROPERTIES.COMBO_UPSELL.CTA_TYPE]:
						'Confirm Time Slot',
				},
			),
		});
	};

	const onPaxSelectionDrawerOpen = () => {
		setIsPaxSelectionDrawerOpen(true);

		trackEvent({
			eventName: ANALYTICS_EVENTS.COMBO_UPSELL.DROPDOWN_CLICKED,
			...getCommonUpsellAnalyticsProperties(
				{
					comboTourGroupId,
					averageRating,
					ratingCount,
					recommendedProductsCount,
					productIndex,
					currency,
					finalPrice: listingPrice?.finalPrice,
					comboDiscount,
				},
				{
					[ANALYTICS_PROPERTIES.COMBO_UPSELL.DROPDOWN_TYPE]: 'Pax',
				},
			),
		});
	};

	const onPaxSelectionDrawerClose = () => {
		setIsPaxSelectionDrawerOpen(false);

		trackEvent({
			eventName: ANALYTICS_EVENTS.COMBO_UPSELL.CTA_CLICKED,
			...getCommonUpsellAnalyticsProperties(
				{
					comboTourGroupId,
					averageRating,
					ratingCount,
					recommendedProductsCount,
					productIndex,
					currency,
					finalPrice: listingPrice?.finalPrice,
					comboDiscount,
				},
				{
					[ANALYTICS_PROPERTIES.COMBO_UPSELL.CTA_TYPE]: 'Confirm Pax',
				},
			),
		});
	};

	const onBreakupDrawerOpen = () => {
		setIsBreakupDrawerOpen(true);

		trackEvent({
			eventName: ANALYTICS_EVENTS.COMBO_UPSELL.CTA_CLICKED,
			...getCommonUpsellAnalyticsProperties(
				{},
				{
					[ANALYTICS_PROPERTIES.COMBO_UPSELL.CTA_TYPE]:
						'Price Breakup Chevron',
				},
			),
		});
	};

	const onBreakupDrawerClose = () => {
		setIsBreakupDrawerOpen(false);
	};

	const bottomBarCTAAction = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COMBO_UPSELL.CTA_CLICKED,
			...getCommonUpsellAnalyticsProperties(
				{
					comboTourGroupId,
					averageRating,
					ratingCount,
					recommendedProductsCount,
					productIndex,
					currency,
					finalPrice: listingPrice?.finalPrice,
					comboDiscount,
				},
				{
					[ANALYTICS_PROPERTIES.COMBO_UPSELL.CTA_TYPE]:
						'Proceed To Checkout',
				},
			),
		});

		const { lang } = Router.query;

		const url = window?.location.href || Router.asPath;
		const query = getQueryObjectFromUrl(url);

		const {
			calculatedRoute,
			calculatedPagesRoute,
			//@ts-expect-error
		} = getBookingFlowRoutes({
			id: comboTourGroupId,
			lang,
			query,
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
		});

		let isSelectionComplete = true;
		let errorToastMessage = '';

		if (hasFlexiStartTime) {
			if (!selectedTourDate && !tourSelectionMap) {
				errorToastMessage =
					strings.COMBO_UPSELL.ERROR_MSGS.DATE_AND_PAX_MISSING;
				notify.show({
					text: errorToastMessage,
					type: 'error',
					timeout: 3000,
				});
				isSelectionComplete = false;
			}

			if (selectedTourDate && !tourSelectionMap) {
				errorToastMessage = strings.COMBO_UPSELL.ERROR_MSGS.PAX_MISSING;
				notify.show({
					text: errorToastMessage,
					type: 'error',
					timeout: 3000,
				});
				isSelectionComplete = false;
			}
		} else {
			if (!selectedTourDate && !selectedTourTime && !tourSelectionMap) {
				errorToastMessage = strings.COMBO_UPSELL.ERROR_MSGS.ALL_MISSING;
				notify.show({
					text: errorToastMessage,
					type: 'error',
					timeout: 3000,
				});
				isSelectionComplete = false;
			}

			if (selectedTourDate && !selectedTourTime && !tourSelectionMap) {
				errorToastMessage =
					strings.COMBO_UPSELL.ERROR_MSGS.TIME_AND_PAX_MISSING;
				notify.show({
					text: errorToastMessage,
					type: 'error',
					timeout: 3000,
				});
				isSelectionComplete = false;
			}

			if (selectedTourDate && selectedTourTime && !tourSelectionMap) {
				errorToastMessage = strings.COMBO_UPSELL.ERROR_MSGS.PAX_MISSING;
				notify.show({
					text: errorToastMessage,
					type: 'error',
					timeout: 3000,
				});
				isSelectionComplete = false;
			}
		}

		if (!isSelectionComplete) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.COMBO_UPSELL.ERROR_TOAST_VIEWED,
				[ANALYTICS_PROPERTIES.COMBO_UPSELL.TOAST_MSG]:
					errorToastMessage ?? '',
			});
			return;
		}

		Router.push(calculatedPagesRoute, calculatedRoute);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		comboTourGroupId,
		hasFlexiStartTime,
		selectedTourDate,
		selectedTourTime,
		tourSelectionMap,
	]);

	return (
		<>
			<UpsellProductCard
				averageRating={averageRating}
				comboDiscount={comboDiscount}
				comboTourGroupId={comboTourGroupId}
				defaultSelectedDate={defaultSelectedDate}
				hasFlexiStartTime={hasFlexiStartTime}
				imageURL={imageUrl}
				isCardSelected={isCardSelected}
				listingPrice={listingPrice}
				onDateSelectionDrawerOpen={onDateSelectionDrawerOpen}
				onMoreDetailsCTAClicked={onMoreDetailsCTAClicked}
				onPaxSelectionDrawerOpen={onPaxSelectionDrawerOpen}
				onProductCardClick={onProductCardClick}
				onTimeSelectionDrawerOpen={onTimeSelectionDrawerOpen}
				productName={productName}
				upsellProductTourId={upsellProductTourId}
				ratingCount={ratingCount}
			/>
			<Conditional if={isDateSelectionDrawerOpen}>
				<Calendar
					changeTourDate={onDateSelection}
					id={comboTourGroupId}
					onClose={onDateSelectionDrawerClose}
					selectedTourDate={selectedTourDate ?? defaultSelectedDate}
					tourId={upsellProductTourId}
					trackDateSelected={trackDateSelected}
				/>
			</Conditional>
			<Conditional if={isTimeSelectionDrawerOpen}>
				<TimeSelectionBottomDrawer
					onTimeDrawerClose={onTimeSelectionDrawerClose}
					onTimeSlotSelection={onTimeSlotSelection}
					productId={comboTourGroupId}
					upsellProductTourId={upsellProductTourId}
					selectedDate={selectedTourDate ?? defaultSelectedDate}
					selectedTime={selectedTourTime}
				/>
			</Conditional>
			<Conditional if={isPaxSelectionDrawerOpen}>
				<PaxSelectionBottomDrawer
					comboTourGroupId={comboTourGroupId}
					onPaxSelectionDrawerClose={onPaxSelectionDrawerClose}
					upsellProductTourId={upsellProductTourId}
				/>
			</Conditional>
			<Conditional if={isBreakupDrawerOpen}>
				<BreakupDrawer
					pricing={pricing}
					product={comboProductDetails}
					booking={comboBookingDetails}
					onBreakupDrawerClose={onBreakupDrawerClose}
					comboTourGroupId={comboTourGroupId}
					upsellProductTourId={upsellProductTourId}
				/>
			</Conditional>
			<Conditional
				if={
					isCardSelected &&
					!(isTimeSelectionDrawerOpen || isPaxSelectionDrawerOpen)
				}
			>
				<UpsellBottomBar
					bottomBarAction={bottomBarCTAAction}
					bottomBarText={strings.COMBO_UPSELL.PROCEED_TO_CHECKOUT}
					isSkippingEnabled={false}
					isSelectionComplete={
						selectedTourDate &&
						tourSelectionMap &&
						(hasFlexiStartTime || selectedTourTime)
					}
					onBreakupDrawerOpen={onBreakupDrawerOpen}
					booking={comboBookingDetails}
					shouldShowBreakupDrawer={COMBO_UPSELL_NON_FEE_TGIDS?.includes(
						initialTourGroupId,
					)}
				/>
			</Conditional>
		</>
	);
};

export default UpsellProductCardWrapper;
