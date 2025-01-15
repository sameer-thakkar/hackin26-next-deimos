import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import useABTesting from 'Hooks/useABTesting';
import { trackEvent } from 'Utils/analytics';
import {
	checkIfProductEnabledForCSRFlow,
	getBookingFlowRoutes,
	getCheckoutMetadataRequestObject,
	getCorrectRouteToBookingFlow,
	getFirstAvailableTimeInTour,
	getFirstAvailableTimeInTourDate,
	getValidPax,
	getValidTourPax,
	hasValidDate,
	hasValidPax,
	hasValidTimeUnderTour,
	hasValidTour,
	hasValidTourDate,
	hasValidTourTime,
	hasValidVariant,
} from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import { formPricingRequest } from 'Utils/pricingUtils';
import {
	checkIfMultiVariantComboProduct,
	getAvailableVariants,
	hasComboVariants,
	isHopOnHopOffRevampEligible,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getFirstAvailableDateForAllTours,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import {
	getCouponCodeFromUrl,
	getDateFromUrl,
	getInstantCheckoutFromUrl,
	getPaxFromUrl,
	getSanitizedPaxQuery,
	getSanitizedTourPaxQuery,
	getTimeFromUrl,
	getTourDateFromUrl,
	getTourFromUrl,
	getTourPaxFromUrl,
	getTourTimeFromUrl,
	getVariantFromUrl,
} from 'Utils/urlUtils';

import { fetchCalendarInventories } from 'Thunks/calendar';
import type { TTourIdRequestTypes } from 'Thunks/checkoutMetadata';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	fetchPricingForRange,
	wrappedFetchAndSetCustomFieldsToPricingStore,
} from 'Thunks/pricing';
import { fetchItineraryData } from 'Thunks/routesItinerary';
import {
	setBookingDate,
	setBookingPeople,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setTourDate,
	setTourPeople,
	setTourSlot,
	setTourTime,
} from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	COMBO_SUBSTEP,
	DEVICE_TYPE,
	FLEXIBLE_START_TIME,
	QUERY_PARAM,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

const getSelectionInfoFromUrl = (location: any) => ({
	dateFromUrl: getDateFromUrl(location),
	timeFromUrl: getTimeFromUrl(location),
	tourFromUrl: getTourFromUrl(location),
	variantFromUrl: getVariantFromUrl(location),
	paxFromUrl: getPaxFromUrl(location),
	couponCodeFromUrl: getCouponCodeFromUrl(location),
	instantCheckout: getInstantCheckoutFromUrl(location),
});

const comboConfigInitialValue: {
	comboStep: number;
	comboSubstep: string;
	selectionQuery: any;
	stage: string;
	[k: string]: any;
} = { comboStep: 0, comboSubstep: '', selectionQuery: {}, stage: '' };

const IS_VALIDATION_COMPLETE_KEY = '__is_validation_complete';

const useCSRBookingRouteValidation = (props: {
	initialPropsCalculatedLocationFromQuery: ReturnType<
		typeof getCorrectRouteToBookingFlow
	>;
	ssrLocation: any;
	/**
	 * ### Caution!
	 * isServer comes from `getInitialProps`, this is not exactly a isClient check
	 * for the first render on direct landing on Booking Flow, this will remain `true`, unless until the next time `getInitialProps` runs in CSR mode (i.e client route change)
	 *
	 * this is useful when you need to evaluate/run something exclusively for the direct landing cases.
	 */
	isServer: boolean;
	ssrComboStep: any;
	ssrComboSubStep: any;
}) => {
	const {
		initialPropsCalculatedLocationFromQuery,
		isServer,
		ssrComboStep,
		ssrComboSubStep,
		ssrLocation,
	} = props;
	const router = useRouter();
	const { query, asPath } = router;
	const [routeValidationStatus, setRouteValidationState] = useState<
		'FINAL' | 'INIT' | 'VALIDATED'
	>(isServer ? 'INIT' : 'FINAL');
	const [finalCalculatedLocationFromQuery, setLocation] = useState({
		calculatedRoute: `${ssrLocation.asPath}${ssrLocation.search}`,
		calculatedHref: `${ssrLocation.href}`,
		calculatedPagesRoute: ssrLocation.pathname,
	});
	const comboConfigDataRef = useRef(comboConfigInitialValue);
	const experimentVariant = useABTesting({
		EXPERIMENT_TYPE: EXPERIMENT_NAMES.BOOKING_FLOW_CSR,
		noTrack: true,
	});

	const shouldUseCSRValidation = experimentVariant === VARIANTS.TREATMENT;

	const isCheckoutPage = asPath.includes('/checkout');
	const deviceType = PlatformUtils.isDesktop()
		? DEVICE_TYPE.DESKTOP
		: DEVICE_TYPE.MOBILE;

	const {
		id: tgid,
		lang,
		[QUERY_PARAM.EDIT_VARIANT_ID]: editVariantId,
	}: {
		id: string;
		lang?: string;
		[k: string]: any;
	} = query as any;
	const {
		dateFromUrl,
		timeFromUrl,
		tourFromUrl: tourIdFromUrl,
		variantFromUrl,
		paxFromUrl,
	} = getSelectionInfoFromUrl(ssrLocation);
	const dispatch = useDispatch();
	const {
		pricing,
		product,
		tourMinInventoryData,
		booking,
		selectedVariantId,
		selectedDate,
		selectedTime,
		selectedTourId,
		tourFirstAvailabilityDateMap,
		getTourMinInventoryData,
	} = useSelector(state => {
		const pricing = getPricing(state, tgid);
		const product = getProduct(state, tgid);
		const tourMinInventoryData = getCalendarInventories(state, tgid);
		const booking = getBooking(state, tgid);
		const selectedVariantId = getSelectedVariantId(state, tgid);
		const selectedDate = getSelectedDate(state, tgid);
		const selectedTime = getSelectedTime(state, tgid);
		const selectedTourId = getSelectedTourId(state, tgid);
		const tourFirstAvailabilityDateMap =
			getFirstAvailableDateForAllTours(state);

		const getTourMinInventoryData = (tourId: number) =>
			getCalendarInventories(state, tgid, tourId);

		return {
			pricing,
			product,
			tourMinInventoryData,
			booking,
			selectedVariantId,
			selectedDate,
			selectedTime,
			selectedTourId,
			tourFirstAvailabilityDateMap,
			getTourMinInventoryData,
		};
	});
	const isCombo = product?.flowType === BOOKING_FLOW_TYPE.COMBO;

	const isProductEnabledForCSRFlow = checkIfProductEnabledForCSRFlow(product);
	const isCSRRouteValidaitonEnabled =
		shouldUseCSRValidation && isProductEnabledForCSRFlow;
	const isPricingReady = pricing?.availabilities?.length;

	useEffect(() => {
		if (
			isProductEnabledForCSRFlow &&
			experimentVariant &&
			!(window as any)['__csrTracked']
		) {
			trackEvent({
				eventName: 'Experiment Viewed',
				'Experiment Name': EXPERIMENT_NAMES.BOOKING_FLOW_CSR,
				'Experiment Variant': experimentVariant,
			});
			(window as any)['__csrTracked'] = true;
		}
	}, [experimentVariant, isCSRRouteValidaitonEnabled]);

	useEffect(() => {
		const isMultiVariantComboProduct =
			checkIfMultiVariantComboProduct(product);

		if (
			isPricingReady &&
			isMultiVariantComboProduct &&
			!hasValidVariant(pricing, variantFromUrl)
		) {
			router.replace(`/tour/${tgid}/?variantId=UNSELECTED`);
			return;
		}
	}, [product, pricing, isPricingReady]);

	useEffect(() => {
		if (!isCSRRouteValidaitonEnabled || !isServer) return;
		if (pricing?.availabilities?.length) return;
		dispatch(wrappedFetchAndSetCustomFieldsToPricingStore(tgid));
		const isHOHO = isHopOnHopOffRevampEligible(product);

		if (isHOHO) {
			dispatch(fetchItineraryData({ id: +tgid, sections: true }));
		}

		const pricingRequest = formPricingRequest({
			id: tgid,
			product,
			defaultSelectedDate: dateFromUrl,
			lang,
			variantFromUrl,
		});

		if (isCombo) {
			const isMultiVariantComboProduct =
				checkIfMultiVariantComboProduct(product);
			const defaultVariantId = getAvailableVariants(product)?.[0]?.id;
			const variantId = isMultiVariantComboProduct
				? variantFromUrl
				: defaultVariantId;
			const comboVariants = product.variants.filter(
				(variant: any) => variant.tours?.length > 1,
			);
			const selectedVariant = comboVariants.find(
				(variant: any) => Number(variant.id) === Number(variantId),
			);
			const tourIds = selectedVariant?.tours
				.map((tour: any) => tour?.id)
				.filter(Boolean);
			if (tourIds?.length)
				tourIds.map((tourId: any) =>
					dispatch(
						fetchCalendarInventories({
							id: tgid,
							tourId,
							variantId: Number(variantFromUrl),
						}),
					),
				);
		} else {
			dispatch(fetchCalendarInventories({ id: tgid }));
		}
		dispatch(fetchPricingForRange(pricingRequest));
	}, [isCSRRouteValidaitonEnabled]);

	const validateNonComboSelections = useCallback(() => {
		const isDateValid = hasValidDate(tourMinInventoryData, dateFromUrl);
		const time = getFirstAvailableTimeInTour(
			pricing,
			dateFromUrl,
			tourIdFromUrl,
			timeFromUrl,
		);
		const isTourValid = hasValidTour(pricing, dateFromUrl, tourIdFromUrl);
		const isVariantValid = hasValidVariant(pricing, variantFromUrl);
		const isTimeValid = hasValidTimeUnderTour(
			pricing,
			dateFromUrl,
			tourIdFromUrl,
			timeFromUrl,
		);
		const people = getValidPax(
			pricing,
			dateFromUrl,
			time,
			tourIdFromUrl,
			paxFromUrl,
			// @ts-expect-error TS(2554): Expected 5 arguments, but got 6.
			product,
		);
		const isPaxValid = hasValidPax(people);

		if (isDateValid) {
			dispatch(
				setBookingDate(
					{
						id: tgid,
						date: dateFromUrl,
						defaultSelection: true,
					},
					false,
				),
			);
		}

		if (isDateValid && isTourValid) {
			dispatch(
				setBookingTourId(
					{ id: tgid, tourId: Number(tourIdFromUrl) },
					false,
				),
			);
		}

		if (isDateValid && isVariantValid) {
			dispatch(
				setBookingVariantId(
					{ id: tgid, variantId: Number(variantFromUrl) },
					false,
				),
			);
		}

		if (isDateValid && isTourValid && isTimeValid) {
			const normalisedTime = getFirstAvailableTimeInTourDate(
				pricing,
				tourIdFromUrl,
				dateFromUrl,
				time,
			);
			dispatch(setBookingTime({ id: tgid, time: normalisedTime }, false));
			dispatch(
				setBookingSlot({
					id: tgid,
					time: normalisedTime,
					pricing,
					tourId: Number(tourIdFromUrl),
				}),
			);
		}

		if (isDateValid && isTourValid && isTimeValid && isPaxValid) {
			dispatch(setBookingPeople({ id: tgid, pricing, people }, false));

			if (isCheckoutPage) {
				const checkoutMetadataRequestObject =
					getCheckoutMetadataRequestObject({
						booking,
						pricing,
					});
				dispatch(fetchCheckoutMetadata(checkoutMetadataRequestObject));
			}
		}
	}, [
		product,
		pricing,
		booking,
		isCheckoutPage,
		tourMinInventoryData,
		isCombo,
	]);

	const validateComboSelections = useCallback(() => {
		let selectionQuery = {};
		const { tourIds, inventoryMapByTourDate } = pricing;
		const isMultiVariantComboProduct =
			checkIfMultiVariantComboProduct(product);
		const defaultVariantId = isMultiVariantComboProduct
			? null
			: getAvailableVariants(product)?.[0]?.id;
		const variantId = variantFromUrl || defaultVariantId;

		if (isCombo && tourIds?.length) {
			const isPricingReadyForAllTours = tourIds.every((tourId: any) => {
				const selectedTourDate = getTourDateFromUrl(
					ssrLocation,
					tourId,
				) as string;

				if (!selectedTourDate) return true;

				const isInventoryAvailable =
					inventoryMapByTourDate?.[tourId]?.[selectedTourDate];

				return isInventoryAvailable;
			});

			if (!isPricingReadyForAllTours) return;
		}

		if (hasValidVariant(pricing, variantId)) {
			selectionQuery = {
				[QUERY_PARAM.VARIANT_ID]: variantId,
			};
			dispatch(
				setBookingVariantId(
					{ id: tgid, variantId: Number(variantId) },
					false,
				),
			);
		}

		// Auto-select Variant in case of single variant product
		if (!isMultiVariantComboProduct && hasComboVariants(product)) {
			const variantId = getAvailableVariants(product)?.[0]?.id;
			dispatch(
				setBookingVariantId(
					{ id: tgid, variantId: Number(variantId) },
					false,
				),
			);
		}

		const tourCount = tourIds.length;
		let stage = BOOKING_FLOW_STAGE.SELECT;
		let comboStep = 1;
		let comboSubstep = COMBO_SUBSTEP.DATE_TIME;
		let isEditFlow = false;

		// For combo's date and time is selected at client side and is not always available in url
		// hence setCheckoutPageInfo cannot be directly used
		const checkoutMetaData: Array<TTourIdRequestTypes> = tourIds.map(
			(tourId: any) => {
				const tourDateFromUrl = getTourDateFromUrl(ssrLocation, tourId);
				const date = hasValidTourDate(pricing, tourDateFromUrl)
					? tourDateFromUrl
					: tourFirstAvailabilityDateMap[tourId];
				const tourTimeFromUrl = getTourTimeFromUrl(ssrLocation, tourId);
				const time =
					hasValidTourTime(pricing, date, tourTimeFromUrl, tourId) &&
					tourTimeFromUrl !== FLEXIBLE_START_TIME
						? tourTimeFromUrl
						: pricing.inventoryMapByTourDate?.[tourId]?.[date]?.[0]
								?.startTime;
				return {
					tourId,
					date,
					time,
				};
			},
		);

		const metaDatarequest = {
			id: tgid as string,
			requestArray: checkoutMetaData,
		};

		dispatch(fetchCheckoutMetadata(metaDatarequest));

		tourIds.forEach((tourId: any, index: any) => {
			let tourSelectionQuery = {};
			const tourDateFromUrl = getTourDateFromUrl(ssrLocation, tourId);
			const tourMinInventoryData = getTourMinInventoryData(+tourId);
			const tourTimeFromUrl = getTourTimeFromUrl(ssrLocation, tourId);
			if (!tourMinInventoryData) return;

			if (!tourDateFromUrl) return;

			const isTourDateValid = hasValidTourDate(
				tourMinInventoryData,
				tourDateFromUrl,
			);
			const isTourTimeValid = hasValidTourTime(
				pricing,
				tourDateFromUrl,
				tourTimeFromUrl,
				tourId,
			);

			const time = getFirstAvailableTimeInTourDate(
				pricing,
				tourId,
				tourDateFromUrl,
				tourTimeFromUrl,
			);

			const tourPaxFromUrl = getTourPaxFromUrl(ssrLocation, tourId);
			const people = getValidTourPax(
				pricing,
				Number(variantId),
				Number(tourId),
				tourDateFromUrl,
				time,
				tourPaxFromUrl,
			);

			const isTourPaxValid = hasValidPax(people);

			if (isTourDateValid) {
				dispatch(
					setTourDate(
						{ id: tgid, date: tourDateFromUrl, tourId },
						false,
					),
				);
				const dateQueryParam = `${QUERY_PARAM.DATE}.${tourId}`;
				tourSelectionQuery = {
					[dateQueryParam]: tourDateFromUrl,
				};
			}

			if (isTourDateValid && isTourTimeValid) {
				const timeQueryParam = `${QUERY_PARAM.TIME}.${tourId}`;
				tourSelectionQuery = {
					...tourSelectionQuery,
					[timeQueryParam]: tourTimeFromUrl,
				};

				comboSubstep = COMBO_SUBSTEP.PAX_FIELDS;
				dispatch(setTourTime({ id: tgid, time, tourId }, false));

				dispatch(
					setTourSlot({
						id: tgid,
						time,
						pricing,
						tourId: parseInt(tourId, 10),
					}),
				);
			}

			if (isTourDateValid && isTourTimeValid && isTourPaxValid) {
				tourSelectionQuery = {
					...tourSelectionQuery,
					...getSanitizedTourPaxQuery(people, tourId),
				};
				comboSubstep = COMBO_SUBSTEP.DATE_TIME;
				dispatch(
					setTourPeople({ id: tgid, pricing, people, tourId }, false),
				);
				if (Number(editVariantId) === Number(tourId) || isEditFlow) {
					// user is editing selection, early return guarantees comboStep is restored correctly
					// and user is not redirected to checkout flow.
					isEditFlow = true;
					return;
				}
				if (comboStep === tourCount) {
					stage = BOOKING_FLOW_STAGE.CHECKOUT;
				}
				if (comboStep === index + 1) {
					comboStep++;
				}
			}
			selectionQuery = {
				...selectionQuery,
				...tourSelectionQuery,
			};
		});

		comboConfigDataRef.current = {
			...comboConfigDataRef.current,
			comboStep,
			comboSubstep,
			selectionQuery,
			stage,
		};

		setRouteValidationState('VALIDATED');

		return {
			comboStep,
			comboSubstep,
			selectionQuery,
			stage,
		};
	}, [pricing, booking, getTourMinInventoryData]);

	const updateRoute = useCallback(() => {
		if (routeValidationStatus === 'VALIDATED') {
			const { selectionQuery, stage } = comboConfigDataRef.current;

			const location = isCombo
				? getBookingFlowRoutes({
						id: tgid,
						lang,
						query: selectionQuery,
						stage,
						source: 'index',
				  })
				: getCorrectRouteToBookingFlow(
						tgid,
						booking,
						{
							location: ssrLocation,
							lang,
							variantId: selectedVariantId,
							date: selectedDate,
							tourId: selectedTourId,
							time: selectedTime,
							pax: getSanitizedPaxQuery(
								getValidTourPax(
									pricing,
									selectedVariantId,
									Number(selectedTourId),
									selectedDate,
									selectedTime,
									paxFromUrl,
								),
							),
						},
						product,
						deviceType,
				  );

			setLocation(location);
			setTimeout(() => {
				(window as any)[IS_VALIDATION_COMPLETE_KEY] = true;
				setRouteValidationState('FINAL');
			}); // Run this at the end of all current operations.
		}
	}, [
		routeValidationStatus,
		isCombo,
		tgid,
		lang,
		booking,
		ssrLocation,
		selectedVariantId,
		selectedDate,
		selectedTourId,
		selectedTime,
		pricing,
		paxFromUrl,
		product,
		deviceType,
	]);

	/**
	 * Route Validation.
	 */
	useEffect(() => {
		if (!isCSRRouteValidaitonEnabled || !isServer) return;
		const areUserFieldsReady = isCheckoutPage
			? Object.keys(pricing?.userFields || {}).length
			: true;

		if (
			tourMinInventoryData &&
			pricing?.availabilities?.length &&
			areUserFieldsReady &&
			routeValidationStatus === 'INIT' &&
			!(window as any)[IS_VALIDATION_COMPLETE_KEY] // `isServer` is retained for browser back cases, a window based key ensures we dont run validation flow unnecessarily.
		) {
			if (isCombo) {
				const comboConfig = validateComboSelections();

				if (comboConfig?.selectionQuery)
					comboConfigDataRef.current = comboConfig;
				else return;
			} else {
				validateNonComboSelections();
			}
			setRouteValidationState('VALIDATED');
		}
	}, [
		isCombo,
		pricing,
		validateNonComboSelections,
		tourMinInventoryData,
		isCSRRouteValidaitonEnabled,
		isServer,
		validateComboSelections,
		routeValidationStatus,
		isCheckoutPage,
	]);

	useEffect(() => {
		if (!isCSRRouteValidaitonEnabled || !isServer) return;

		if (
			pricing?.availabilities?.length &&
			routeValidationStatus === 'VALIDATED'
		) {
			updateRoute();
		}
	}, [
		updateRoute,
		pricing,
		isCSRRouteValidaitonEnabled,
		isServer,
		routeValidationStatus,
	]);

	// if initialProps has already figured out valid route, we use it (i.e for all flow types yet to be migrated or CSR case)
	// check can be removed once all flow types are migrated to CSR.
	if (initialPropsCalculatedLocationFromQuery?.['calculatedHref']?.length > 0)
		return {
			location: initialPropsCalculatedLocationFromQuery,
			isRouteValidationPending: false,
			comboStep: ssrComboStep,
			comboSubstep: ssrComboSubStep,
			isCombo,
		};

	const { comboStep, comboSubstep } = comboConfigDataRef.current;

	return {
		location:
			finalCalculatedLocationFromQuery ||
			initialPropsCalculatedLocationFromQuery,
		comboStep,
		comboSubstep,
		isRouteValidationPending:
			isCSRRouteValidaitonEnabled && routeValidationStatus !== 'FINAL',
		isCombo,
	};
};

export default useCSRBookingRouteValidation;
