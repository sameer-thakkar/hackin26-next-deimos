import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { parse } from 'cookie';
import Cookies from 'js-cookie';
import cookie from 'nookies';

import { renderError } from 'Server/errors';

import BookingFlowData from 'Containers/common/bookingFlowData/bookingFlowData';
import BookingFlowRoute from 'Containers/common/bookingFlowRoute';

import usePriorityFilter from 'Hooks/usePriorityFilter';
import { parseQueryParams } from 'Utils/airportTransfers/index';
import {
	determineLanguageFilter,
	getAdditionalProperty,
	getBookingFlowRoutes,
	getBookingFlowUrl,
	getCorrectRouteToBookingFlow,
	getFilteredVariantList,
	getFilterVsTourIdMapping,
	getFirstAvailableTimeAcrossTours,
	getFirstAvailableTimeInTour,
	getFirstAvailableTimeInTourDate,
	getSortedFilterList,
	getValidBroadwayPax,
	getValidPax,
	getValidTourPax,
	getVariantOrdering,
	hasValidDate,
	hasValidPax,
	hasValidTime,
	hasValidTimeUnderTour,
	hasValidTour,
	hasValidTourDate,
	hasValidTourTime,
	hasValidTourUnderTime,
	hasValidVariant,
	isComboVariant,
	isComboVariantFromProduct,
	isTourGroupOpenDated,
	setCheckoutPageInfo,
	validateLiveInventoryFromCache,
} from 'Utils/bookingFlowUtils';
import {
	getTourSelectionState,
	isDVTBookingFlow,
	isPropertySelectionFlow,
} from 'Utils/bookingUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { nextDateFormatted } from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { read, write } from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { formPricingRequest, getDateWeekRange } from 'Utils/pricingUtils';
import {
	checkIfMultiVariantComboProduct,
	getAvailableVariants,
	getProductMetaDescription,
	getProductPageTitle,
	getURLSlugForEntity,
	hasComboVariants,
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
	isHopOnHopOffRevampEligible,
} from 'Utils/productUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import {
	getBooking,
	getCalendarInventories,
	getFirstAvailableDateForAllTours,
	getHost,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
	getProductFeatureFlags,
} from 'Utils/stateUtils';
import {
	getCouponCodeFromUrl,
	getCurrentUrl,
	getDateFromUrl,
	getInstantCheckoutFromUrl,
	getLocationObjectFromRouter,
	getPaxFromUrl,
	getSanitizedPaxQuery,
	getSanitizedTourPaxQuery,
	getTimeFromUrl,
	getTourDateFromUrl,
	getTourFromUrl,
	getTourPaxFromUrl,
	getTourTimeFromUrl,
	getVariantFromUrl,
	isNumericProductId,
} from 'Utils/urlUtils';

import { fetchAirportsForTourCity } from 'Thunks/airportTransfersBookingData';
import { fetchCalendarInventories } from 'Thunks/calendar';
import type { TTourIdRequestTypes } from 'Thunks/checkoutMetadata';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import { fetchCities } from 'Thunks/city';
import {
	fetchAndSetCustomFieldsToPricingStore,
	fetchPricingForRange,
} from 'Thunks/pricing';
import { fetchProduct, fetchProductFeatureFlags } from 'Thunks/product';
import { fetchReviewsByTgid } from 'Thunks/review';
import { fetchItineraryData } from 'Thunks/routesItinerary';
import { setAirportTranferSearchFormState } from 'Actions/airportTransferSearch';
import {
	resetBookingStore,
	setAirportTransfersBookingQuoteId,
	setBookingDate,
	setBookingFilterValue,
	setBookingPeople,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setInstantCheckoutType,
	setTourDate,
	setTourPeople,
	setTourSlot,
	setTourTime,
	setVariantFlow,
} from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	COMBO_SUBSTEP,
	COOKIE,
	DISABLE_SELECT_PAGE_COLLECTIONS,
	DISABLE_SELECT_PAGE_DOMAINS,
	DISABLE_SELECT_PAGE_TGIDS,
	DOMAINS_WITH_INDEXED_BOOKING_FLOWS,
	FLEXIBLE_START_TIME,
	HSID_DEFAULT_VALUE,
	INSTANT_CHECKOUT_TOUR_IDS,
	LOG_LEVELS,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

const SmartLook = dynamic(() => import('Components/common/smartLook'), {
	ssr: false,
});

const getSelectionInfoFromUrl = (location: any) => ({
	dateFromUrl: getDateFromUrl(location),
	timeFromUrl: getTimeFromUrl(location),
	tourFromUrl: getTourFromUrl(location),
	variantFromUrl: getVariantFromUrl(location),
	paxFromUrl: getPaxFromUrl(location),
	couponCodeFromUrl: getCouponCodeFromUrl(location),
	instantCheckout: getInstantCheckoutFromUrl(location),
});

const OPTIMISED_CALENDAR_FETCH_FLAG = '__should_skip_calendar_fetch';

const BookingFlow = (props: any) => {
	const {
		calculatedLocationFromQuery,
		isServer,
		cookies,
		errorMessageToShow,
		helmetFunctions,
		location,
		isCombo,
		comboStep,
		comboSubstep,
		showRevampExperiment,
		showCartPage,
		showHoHoExperimentV2,
		showHopOnHopOffRevampExperiment,
		showBroadwayExperiment,
	} = props;
	const dispatch = useDispatch();

	const {
		query: { id, time, date, lang },
	} = location;

	const router = useRouter();

	const { instantCheckout, variantFromUrl } =
		getSelectionInfoFromUrl(location);
	const { booking, pricing, isPriceFetchInProgress, product } = useSelector(
		state => {
			const booking = getBooking(state, id) ?? {};
			const pricing = getPricing(state, id) ?? {};
			const product = getProduct(state, id) ?? {};
			const isPriceFetchInProgress = getPriceFetchingStatus(state, id);

			return {
				product,
				booking,
				pricing,
				isPriceFetchInProgress,
			};
		},
	);

	const { priorityFilterType, skipFilterSelection } = usePriorityFilter({
		id,
	});
	const showFilters =
		(isFilterPropertiesFlow(product) || isGuidedTourFlow(product)) &&
		!skipFilterSelection;

	useEffect(() => {
		const { livePricingSupported } = product || {};
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);
		if (isPriceFetchInProgress) return;

		if (isLivePricingEnabled || !Object.keys(pricing || {})?.length) {
			let selectedDate = booking?.selectedDate;
			const dateRange = getDateWeekRange({
				selectedDate,
			});

			// if we have already waited for Calendar API to respond with live prices
			// in GetInitialProps, we can skip price refresh (usually on CSR cases.)
			if (!(window as any)[OPTIMISED_CALENDAR_FETCH_FLAG])
				dispatch(fetchCalendarInventories({ id }));

			dispatch(
				fetchPricingForRange({
					productId: id,
					...(isCombo
						? { variantId: variantFromUrl as string }
						: null),
					lang: lang,
					flushExistingInventories: true,
					selectedDate,
					...dateRange,
				}),
			);
		}
	}, []);

	useEffect(() => {
		const {
			inventoryMapByDate,
			tourIds,
			inventoryMapByTourDate,
			sortedInventoryDates,
		} = pricing || {};
		let selectedDate = booking?.selectedDate;
		let isInventoryDataAvailable = inventoryMapByDate?.[selectedDate];

		if (isCombo) {
			tourIds.forEach((tourId: any) => {
				const selectionState = getTourSelectionState(booking, tourId);
				const { selectedTourDate } = selectionState || {};

				// early return, date Selection for next tour in combo hasnt happened yet.
				if (!selectedTourDate) return;

				const isInventoryAvailable =
					inventoryMapByTourDate?.[tourId]?.[selectedTourDate];

				if (!isInventoryAvailable) {
					isInventoryDataAvailable = false;
					selectedDate = selectedTourDate;
				}
			});
		}

		if (selectedDate && !isInventoryDataAvailable) {
			const dateRange = getDateWeekRange({
				selectedDate,
				sortedInventoryDates,
			});
			dispatch(
				// @ts-expect-error TS(2345): Argument of type '{ fromDate?: undefined; toDate?:... Remove this comment to see the full error message
				fetchPricingForRange({
					productId: id,
					...(isCombo ? { variantId: variantFromUrl } : null),
					lang: lang,
					selectedDate,
					...dateRange,
				}),
			);
		}
	}, [booking, isCombo]);

	useEffect(() => {
		const instantCheckoutToursFromLocalStorage = read(
			INSTANT_CHECKOUT_TOUR_IDS,
		);
		const isTourInstantCheckoutType =
			instantCheckoutToursFromLocalStorage &&
			instantCheckoutToursFromLocalStorage.includes(String(id));
		if (instantCheckout) {
			if (!isTourInstantCheckoutType) {
				write(
					INSTANT_CHECKOUT_TOUR_IDS,
					instantCheckoutToursFromLocalStorage
						? [...instantCheckoutToursFromLocalStorage, id]
						: [id],
				);
			}
			dispatch(setInstantCheckoutType({ id }));
		}

		if (instantCheckoutToursFromLocalStorage) {
			if (isTourInstantCheckoutType) {
				dispatch(setInstantCheckoutType({ id }));
			}
		}
		if (date) write('dateQuery', date);
		if (time) write('timeQuery', time);
	}, [date, dispatch, id, instantCheckout, time]);

	useEffect(() => {
		if (!window.location.pathname.includes('/select')) {
			sessionStorage.removeItem('prevPathName');
		}

		if (router?.query?.hsid) {
			const query = { ...router.query };
			delete query.hsid;
			router.replace(
				{
					pathname: router.pathname,
					query,
				},
				undefined,
				{ shallow: true },
			);
		}
	}, []);

	return (
		<>
			<HelmetUtilities {...helmetFunctions} />
			<SmartLook cookies={cookies} />
			<BookingFlowData {...props} variantId={variantFromUrl}>
				<BookingFlowRoute
					// @ts-expect-error TS(2322): Type '{ calculatedLocationFromQuery: any; isServer... Remove this comment to see the full error message
					calculatedLocationFromQuery={calculatedLocationFromQuery}
					isServer={isServer}
					errorMessageToShow={errorMessageToShow}
					isCombo={isCombo}
					comboStep={comboStep}
					comboSubstep={comboSubstep}
					showRevampExperiment={showRevampExperiment}
					showFilters={showFilters}
					priorityFilterType={priorityFilterType}
					showCartPage={showCartPage}
					showHoHoExperimentV2={showHoHoExperimentV2}
					showHopOnHopOffRevampExperiment={
						showHopOnHopOffRevampExperiment
					}
					showBroadwayExperiment={showBroadwayExperiment}
				/>
			</BookingFlowData>
		</>
	);
};

BookingFlow.getInitialProps = async (ctx: any) => {
	const { store, query, pathname, req, asPath, res, localizedStrings } = ctx;
	const { id, lang, [QUERY_PARAM.EDIT_VARIANT_ID]: editVariantId } = query;
	const isServer = !!req;
	const isMobile = !PlatformUtils.isDesktop();
	const isCheckoutPage = asPath.includes('checkout');
	const isMWebPaxSelectionStage = asPath.includes(BOOKING_FLOW_SUBSTAGE.PAX);
	const isMWebTimeSelectionStage = asPath.includes(
		BOOKING_FLOW_SUBSTAGE.TIME,
	);
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const deviceType = PlatformUtils.cdnDetectDevice(req);
	const location = getLocationObjectFromRouter(query, pathname, asPath);

	if (!isNumericProductId(id)) {
		renderError(res, 404);
	}

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	let isOpenDated, isPrivateAirportTransferFlow;
	/*
	 *
	 * Data required by all the components in booking flow
	 *
	 */
	const {
		dateFromUrl,
		timeFromUrl,
		tourFromUrl: tourIdFromUrl,
		variantFromUrl,
		paxFromUrl,
		instantCheckout,
	} = getSelectionInfoFromUrl(location);

	const cookieData = req?.headers?.cookie
		? parse(req?.headers?.cookie as any)
		: {};

	const userPreferences =
		(Object.keys(cookieData).includes(COOKIE.USER_PREFERENCES) &&
			JSON.parse(cookieData[COOKIE.USER_PREFERENCES])) ??
		{};

	let defaultSelectedDate = dateFromUrl ?? userPreferences?.selectedDate;

	const cookies = req ? cookie.get(ctx) : cookie.get();
	const isPaxOnSelectPage = false;

	let hsid;

	if (cookies[COOKIE.SANDBOX_ID]) {
		hsid = cookies[COOKIE.SANDBOX_ID];
	} else if (Cookies.get(COOKIE.SANDBOX_ID)) {
		hsid = Cookies.get(COOKIE.SANDBOX_ID);
	} else if (query?.hsid) {
		hsid = query.hsid;
		// Set cookie when reading from query params
		if (isServer) {
			cookie.set(ctx, COOKIE.SANDBOX_ID, hsid);
		} else {
			Cookies.set(COOKIE.SANDBOX_ID, hsid);
		}
	} else {
		hsid = HSID_DEFAULT_VALUE;
		sendCoralogixLog({
			title: '[Select Page Experiment Resolution]: HSID not found',
			severity: LOG_LEVELS.INFO as any,
			metaData: {
				hsidFromQuery: query?.hsid,
				hsidFromCookie: hsid,
				currentUrl,
				referer: req?.headers?.referer,
			},
		});
	}

	if (query.cancellationInsuranceVariant) {
		cookie.set(
			ctx,
			'cancellationInsuranceVariantFromMB',
			query.cancellationInsuranceVariant,
		);
	}

	const shouldFetchLiveInventory = validateLiveInventoryFromCache(
		cookies,
		`${id}`,
	);

	let pricing: any,
		product: any,
		isBroadwayProduct: any,
		productFeatureFlags: any;

	store.dispatch(changePage(PAGE_TYPE.BOOKING));

	if (isServer) {
		await Promise.all([
			store.dispatch(
				fetchProduct({
					id,
					lang,
					req,
					message: `book page - server - ${currentUrl}`,
				}),
			),
			store.dispatch(resetBookingStore({ id })),
			store.dispatch(fetchCities()),
			store.dispatch(fetchProductFeatureFlags({ id })),
		]);

		product = getProduct(store.getState(), id);
		productFeatureFlags = getProductFeatureFlags(store.getState(), id);
		isBroadwayProduct = isReservationFlow(product);
		isOpenDated = isTourGroupOpenDated(product);
		isPrivateAirportTransferFlow =
			product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

		store.dispatch(
			changeCity({
				cityCode: product?.city?.code,
			}),
		);

		product = getProduct(store.getState(), id);
		/**
		 * Calendar Data Fetch.
		 */
		let variantId = Number(variantFromUrl);
		const isMultiVariantComboProduct =
			checkIfMultiVariantComboProduct(product);
		if (!isMultiVariantComboProduct && hasComboVariants(product)) {
			variantId = getAvailableVariants(product)?.[0]?.id;
		}

		const isCombo = isComboVariantFromProduct(product, variantId);
		const isHOHO = isHopOnHopOffRevampEligible(product);

		const airportTransferForTourCitiesPromise: any[] = [];
		if (isPrivateAirportTransferFlow) {
			airportTransferForTourCitiesPromise.push(
				store.dispatch(fetchAirportsForTourCity(id)),
			);
		}

		const hohoItineraryPromise: any[] = [];
		if (isHOHO) {
			hohoItineraryPromise.push(
				store.dispatch(
					fetchItineraryData({ id: id, sections: true, lang }),
				),
			);
			hohoItineraryPromise.push(
				store.dispatch(
					fetchReviewsByTgid({ tgId: id, lang, limit: 1000 }),
				),
			);
		}

		let calendarAPIFetchPromises: any[] = [];
		if (isCombo) {
			const comboVariants = product.variants.filter(
				(variant: any) => variant.tours?.length > 1,
			);
			const selectedVariant = comboVariants.find(
				(variant: any) => Number(variant.id) === Number(variantId),
			);
			const tourIds = selectedVariant.tours
				.map((tour: any) => tour?.id)
				.filter(Boolean);

			if (tourIds.length)
				calendarAPIFetchPromises = tourIds.map((tourId: any) =>
					store.dispatch(
						fetchCalendarInventories({
							id,
							tourId,
							shouldFetchLiveInventory,
							variantId: Number(variantId),
						}),
					),
				);
		}

		// No need to fetch calendar data for airport transfers
		if (!isPrivateAirportTransferFlow) {
			calendarAPIFetchPromises.push(
				store.dispatch(
					fetchCalendarInventories({ id, shouldFetchLiveInventory }),
				),
			);
		}

		if (instantCheckout) {
			store.dispatch(setInstantCheckoutType({ id }));
		}

		pricing = getPricing(store.getState(), id);

		const pricingRequestWithDateSelection = formPricingRequest({
			id,
			product,
			defaultSelectedDate,
			lang,
			shouldFetchLiveInventory,
			variantFromUrl,
		});

		const pricingRequestWithoutDateSelection = formPricingRequest({
			id,
			product,
			defaultSelectedDate: null,
			lang,
			shouldFetchLiveInventory,
			variantFromUrl,
		});

		await Promise.all([
			...airportTransferForTourCitiesPromise,
			...hohoItineraryPromise,
			...calendarAPIFetchPromises,
			fetchAndSetCustomFieldsToPricingStore({
				id,
				state: store.getState(),
				dispatch: store.dispatch,
			}),
			store.dispatch(
				fetchPricingForRange(pricingRequestWithDateSelection),
			),
			store.dispatch(
				fetchPricingForRange(pricingRequestWithoutDateSelection),
			),
		]);

		pricing = getPricing(store.getState(), id);

		if (isCombo) {
			const { inventoryMapByTourDate, sortedInventoryDates, tourIds } =
				pricing;
			const tourFirstAvailabilityDateMap =
				getFirstAvailableDateForAllTours(store.getState());

			await Promise.all([
				...tourIds.map((tourId: any) => {
					const tourDateFromUrl = getTourDateFromUrl(
						location,
						tourId,
					);
					const tourMinInventoryData = getCalendarInventories(
						store.getState(),
						id,
						tourId,
					);
					const isValidTourDateInUrl = hasValidTourDate(
						tourMinInventoryData,
						tourDateFromUrl,
					);
					const selectedDate = isValidTourDateInUrl
						? tourDateFromUrl
						: tourFirstAvailabilityDateMap[tourId]; // pick first available date for tourId from calendar store if no date selected.
					const dateRange = getDateWeekRange({
						selectedDate,
						sortedInventoryDates,
					});
					const dateInventoryMap = inventoryMapByTourDate?.[tourId];
					const isTourInventoryEmpty =
						Object.keys(dateInventoryMap ?? {})?.length === 0;
					const isSelectedDateTourInventoryEmpty =
						isValidTourDateInUrl &&
						// @ts-expect-error TS(2538): Type '(string | null)[]' cannot be used as an inde... Remove this comment to see the full error message
						!inventoryMapByTourDate?.[tourId]?.[tourDateFromUrl]
							?.length;

					if (
						isTourInventoryEmpty ||
						isSelectedDateTourInventoryEmpty
					) {
						return store.dispatch(
							fetchPricingForRange({
								productId: id,
								variantId: variantFromUrl as string,
								lang: lang,
								selectedDate,
								shouldFetchLiveInventory,
								...dateRange,
							}),
						);
					}
				}),
			]);
		}
	}

	if (!isServer) {
		const clientPromises = [];
		if (!product) {
			clientPromises.push(
				store.dispatch(
					fetchProduct({
						id,
						lang,
						req,
						message: `book page - client - ${currentUrl}`,
					}),
				),
			);
		}
		if (!productFeatureFlags) {
			clientPromises.push(
				store.dispatch(fetchProductFeatureFlags({ id })),
			);
		}
		await Promise.all(clientPromises);
		product = getProduct(store.getState(), id);
		productFeatureFlags = getProductFeatureFlags(store.getState(), id);
	}

	const isCrossSellEnabled = productFeatureFlags?.crossSellEnabled;
	const isAddOnEnabled = productFeatureFlags?.addOnEnabled;
	const isHsidValid = hsid && hsid !== HSID_DEFAULT_VALUE;

	const getCartExperimentVariant = (): string | undefined => {
		const experimentName = isAddOnEnabled
			? EXPERIMENT_NAMES.ADD_ON_EXPERIMENT
			: EXPERIMENT_NAMES.CROSS_SELL_EXPERIMENT;

		return (
			query?.experimentOverride ??
			getABTestingVariantBySandboxId(experimentName, hsid, true)
		);
	};

	const showCartPage =
		isHsidValid &&
		(isCrossSellEnabled || isAddOnEnabled) &&
		getCartExperimentVariant() === VARIANTS.TREATMENT;

	const { livePricingSupported } = product || {};
	const isLivePricingEnabled = checkIsLivePricingEnabled(
		PAGE_TYPE.BOOKING,
		livePricingSupported,
	);
	if (
		isLivePricingEnabled &&
		!(isCheckoutPage || isMWebPaxSelectionStage || isMWebTimeSelectionStage)
	) {
		// pre-emptive fetch to write live prices to our DB
		const calendarLivePricePromise = store.dispatch(
			fetchCalendarInventories({ id, shouldFetchLivePrice: true }),
		);
		if (!isServer) {
			await calendarLivePricePromise;
			(window as any)[OPTIMISED_CALENDAR_FETCH_FLAG] = true;
		}
	}

	const indexedDomain = DOMAINS_WITH_INDEXED_BOOKING_FLOWS.find(domain =>
		currentUrl.includes(domain),
	);

	const isNoIndex = !indexedDomain;

	const experiencePageUrl = getURLSlugForEntity({
		product: getProduct(store.getState(), id),
		paramLang: lang,
	});

	const bookingFlowUrl = `https://${indexedDomain}${getBookingFlowUrl({
		id,
		lang,
	})}/`;

	const canonicalUrl = !isNoIndex ? bookingFlowUrl : experiencePageUrl;

	const helmetFunctions = {
		title: getProductPageTitle(getProduct(store.getState(), id)),
		canonicalUrl,
		metaDescription: getProductMetaDescription(
			getProduct(store.getState(), id),
		),
		isNoIndex,
		currentUrl,
	};

	/*
	 *
	 * Checking the correct stage of the booking flow by
	 * manipulating the query params.
	 *
	 */

	// All data variables required for routing
	let calculatedLocationFromQuery = null;
	let errorMessageToShow = null;
	pricing = getPricing(store.getState(), id);
	const booking = getBooking(store.getState(), id);
	const isMultiVariantComboProduct = checkIfMultiVariantComboProduct(product);
	const onVariantChange = ({ id, variantId }: any) =>
		store.dispatch(
			setBookingVariantId({ id, variantId: Number(variantId) }, false),
		);
	const onDateChange = ({ id, date }: any) => {
		store.dispatch(
			setBookingDate({ id, date, defaultSelection: true }, false),
		);
	};
	const onTimeChange = ({ id, time }: any) =>
		store.dispatch(setBookingTime({ id, time }, false));
	const onTourChange = ({ id, tourId }: any) =>
		store.dispatch(setBookingTourId({ id, tourId: Number(tourId) }, false));
	const onPeopleChange = ({ id, pricing, people }: any) =>
		store.dispatch(setBookingPeople({ id, pricing, people }, false));
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	const onSetBookingSlot = ({ id, pricing, time, tourId }) =>
		store.dispatch(
			setBookingSlot({
				id,
				time,
				pricing,
				tourId: tourId ? Number(tourId) : null,
			}),
		);
	const onTourDateChange = ({ id, date, tourId }: any) =>
		store.dispatch(setTourDate({ id, date, tourId }, false));
	const onTourTimeChange = ({ id, time, tourId }: any) => {
		store.dispatch(setTourTime({ id, time, tourId }, false));
	};
	const onTourSlotChange = ({ id, time, tourId }: any) => {
		store.dispatch(
			setTourSlot({
				id,
				time,
				pricing,
				tourId: parseInt(tourId, 10),
			}),
		);
	};

	const tourMinInventoryData = getCalendarInventories(store.getState(), id);

	const isDefaultDateValid = hasValidDate(
		tourMinInventoryData,
		defaultSelectedDate,
	);

	if (!isOpenDated && (!defaultSelectedDate || !isDefaultDateValid)) {
		defaultSelectedDate = pricing?.sortedInventoryDates?.[0];
	}

	if (product?.flowType === BOOKING_FLOW_TYPE.SVG) {
		defaultSelectedDate = dateFromUrl;
	}

	if (product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER) {
		defaultSelectedDate = dateFromUrl;
	}

	let showRevampExperiment = false;

	let showBroadwayExperiment = query?.experimentOverride
		? query?.experimentOverride === VARIANTS.TREATMENT
			? true
			: false
		: booking?.isExperimentalBroadwayFlow;

	let expVariant;

	const currentDomain = currentUrl
		?.replace('https://', '')
		?.replace('http://', '')
		?.replace('www.', '')
		?.split('/')[0]
		?.replace('.com', '');

	if (
		product &&
		!DISABLE_SELECT_PAGE_COLLECTIONS.includes(
			Number(product?.primarySubCategory?.id),
		) &&
		hasMultipleAvailableVariants(product) &&
		isMobile &&
		id &&
		!isPropertySelectionFlow(product) &&
		isDVTBookingFlow(product) &&
		!DISABLE_SELECT_PAGE_TGIDS.includes(String(id)) &&
		!DISABLE_SELECT_PAGE_DOMAINS.includes(currentDomain)
	) {
		if (query?.experimentVariant) {
			if (query?.experimentVariant === VARIANTS.TREATMENT) {
				showRevampExperiment = true;
			} else {
				showRevampExperiment = false;
			}
		} else {
			expVariant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SELECT_REVAMP,
				hsid,
				true,
			);

			showRevampExperiment =
				hsid && hsid !== HSID_DEFAULT_VALUE
					? expVariant === VARIANTS.TREATMENT
					: false;
		}

		sendCoralogixLog({
			title: 'Select Page Experiment Resolution',
			severity: LOG_LEVELS.INFO as any,
			metaData: {
				hsid: hsid,
				currentUrl,
				showRevampExperiment: showRevampExperiment,
				expVariant,
				referer: req?.headers?.referer,
			},
		});
	}

	if (
		isReservationFlow(product) &&
		typeof query?.experimentOverride !== 'string' &&
		typeof booking?.isExperimentalBroadwayFlow !== 'boolean'
	) {
		showBroadwayExperiment =
			hsid && hsid !== HSID_DEFAULT_VALUE
				? getABTestingVariantBySandboxId(
						EXPERIMENT_NAMES.BROADWAY_SELECT_PAGE_REVAMP,
						hsid,
						true,
				  ) === VARIANTS.TREATMENT
				: false;
	}

	if (showRevampExperiment) {
		store.dispatch(
			setVariantFlow({ id, isExperimentalFlow: showRevampExperiment }),
		);
	}

	const host = getHost(store.getState());
	const isHopOnHopOffMB = host?.includes('hop-on-hop-off');

	const showHopOnHopOffRevampExperiment =
		isHopOnHopOffMB && hsid && hsid !== HSID_DEFAULT_VALUE
			? getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.HOP_ON_HOP_OFF_DWEB_REVAMP,
					hsid,
					true,
			  ) === VARIANTS.TREATMENT &&
			  !isMobile &&
			  BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF === product?.flowType
			: false;

	const experimentVariants = {
		showHopOnHopOffRevampExperiment,
		showRevampExperiment,
		showCartPage,
		showHoHoExperimentV2:
			isMobile && product?.flowType === BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF,
		showBroadwayExperiment,
	};

	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	const onTourPeopleChange = ({ id, pricing, people, tourId }) =>
		store.dispatch(setTourPeople({ id, pricing, people, tourId }, false));

	let variantId = variantFromUrl;
	// Auto-select Variant in case of single variant product
	if (!isMultiVariantComboProduct && hasComboVariants(product)) {
		variantId = getAvailableVariants(product)?.[0]?.id;
		onVariantChange({ id, variantId });
	}
	const isCombo = isComboVariant(pricing, variantId);

	const isGuidedTours = isGuidedTourFlow(product);
	const filterVsTourIdMapping = getFilterVsTourIdMapping({
		pricing,
		filterType: 'LANGUAGE_CODE',
	});

	if (isGuidedTours && isServer && !isMobile) {
		const filterValue = booking?.filterValue;

		if (!filterValue) {
			if (Object.keys(filterVsTourIdMapping).length === 1) {
				await store.dispatch(
					setBookingFilterValue({
						id,
						filterValue: Object.keys(filterVsTourIdMapping)[0],
						defaultSelection: true,
					}),
				);
			} else {
				if (
					!Object.keys(filterVsTourIdMapping)?.includes(
						lang ? lang.toUpperCase() : 'EN',
					)
				) {
					await store.dispatch(
						setBookingFilterValue({
							id,
							filterValue: null,
							defaultSelection: true,
						}),
					);
				} else {
					const variantList =
						getFilteredVariantList({
							pricing,
							selectedDate: defaultSelectedDate,
							inventoryData: tourMinInventoryData,
						}) ?? [];

					const sortedVariantList = getVariantOrdering({
						variantList,
						pricing,
						lang,
						selectedDate: defaultSelectedDate,
						sortByLanguage: true,
					});

					const sortedFilterList = getSortedFilterList({
						sortedVariantList,
						priorityFilterType: 'LANGUAGE_CODE',
					});

					let filter = getAdditionalProperty(
						sortedFilterList[0]?.tour,
						'LANGUAGE_CODE',
					)?.[0];

					if (pricing.inventoryMapByDate[defaultSelectedDate]) {
						filter = determineLanguageFilter(
							lang,
							filterVsTourIdMapping,
							defaultSelectedDate,
							id,
							store.getState(),
						);
					}

					await store.dispatch(
						setBookingFilterValue({ id, filterValue: filter }),
					);
				}
			}
		} else {
			store.dispatch(setBookingFilterValue({ id, filterValue }));
		}
	}

	let airportTransferQuoteIdFromQuery: string | null = null;
	// Airport transfer Checkout flow
	if (isPrivateAirportTransferFlow) {
		airportTransferQuoteIdFromQuery = query[
			QUERY_PARAM.AIRPORT_TRANSFER_QUOTE_ID
		] as string;

		if (airportTransferQuoteIdFromQuery) {
			await store.dispatch(
				setAirportTransfersBookingQuoteId({
					id,
					quoteId: airportTransferQuoteIdFromQuery,
				}),
			);
			onDateChange({ id, date: dateFromUrl });
			onTimeChange({ id, time: timeFromUrl });
			onSetBookingSlot({
				id,
				tourId: tourIdFromUrl,
				pricing,
				time: timeFromUrl,
			});
		}
	}

	if (isPrivateAirportTransferFlow) {
		const parsedStateFromQuery = parseQueryParams(location.search);

		store.dispatch(setAirportTranferSearchFormState(parsedStateFromQuery));

		const variant = product?.variants[0];
		const variantId = variant?.id;
		const tourId = variant?.tours?.[0]?.id;

		onTourChange({ id, tourId: tourId });
		onVariantChange({ id, variantId: variantId });

		if (
			parsedStateFromQuery.pickupDate &&
			parsedStateFromQuery.pickupTime
		) {
			onDateChange({ id, date: parsedStateFromQuery.pickupDate });
			onTimeChange({ id, time: timeFromUrl });
			onSetBookingSlot({
				id,
				tourId: tourId,
				pricing,
				time: timeFromUrl,
			});
		}
	}

	if (isOpenDated) {
		const { variantIds, tourIds, availabilities } = pricing;
		let nextDateInExperienceCity = nextDateFormatted(new Date());
		let firstTime = availabilities.find(
			(inventory: any) =>
				inventory.startDate === nextDateInExperienceCity,
		)?.startTime;

		if (!firstTime) {
			// In case inventory is not available on the next date, use the first date/time that has inventory
			const nextAvailability = availabilities[0];
			nextDateInExperienceCity = nextAvailability.startDate;
			firstTime = nextAvailability.startTime;
		}
		// Preselect tour and variant for single variant experiences since there will be no select page
		const selectedTourId = tourIds.length === 1 ? tourIds[0] : null;
		const selectedVariantId =
			variantIds.length === 1 ? variantIds[0] : null;

		onDateChange({ id, date: nextDateInExperienceCity });
		onSetBookingSlot({
			id,
			tourId: selectedTourId,
			pricing,
			time: firstTime,
		});
		if (isCheckoutPage) {
			await setCheckoutPageInfo(store, id);
		}
		onVariantChange({ id, variantId: selectedVariantId });
	}

	if (isMultiVariantComboProduct && !hasValidVariant(pricing, variantId)) {
		const { id } = product;
		const productPageQuery = '?variantId=UNSELECTED';
		return {
			helmetFunctions,
			calculatedLocationFromQuery: {
				calculatedRoute: `/tour/${id}${productPageQuery}`,
				calculatedHref: `/tour/${id}`,
				calculatedPagesRoute: `/tour/[id]${productPageQuery}`,
			},
			isServer,
			isCombo,
			errorMessageToShow,
			location,
			...experimentVariants,
		};
	}

	if (isCombo && isServer) {
		let selectionQuery = {};
		const { tourIds } = pricing;
		if (hasValidVariant(pricing, variantId)) {
			selectionQuery = {
				[QUERY_PARAM.VARIANT_ID]: variantId,
			};
			onVariantChange({ id, variantId });
		}
		const tourCount = tourIds.length;
		let stage = BOOKING_FLOW_STAGE.SELECT;
		let comboStep = 1;
		let comboSubstep = COMBO_SUBSTEP.DATE_TIME;
		let isEditFlow = false;

		const tourFirstAvailabilityDateMap = getFirstAvailableDateForAllTours(
			store.getState(),
		);

		// For combo's date and time is selected at client side and is not always available in url
		// hence setCheckoutPageInfo cannot be directly used
		const checkoutMetaData: Array<TTourIdRequestTypes> = tourIds.map(
			(tourId: any) => {
				const tourDateFromUrl = getTourDateFromUrl(location, tourId);
				const date = hasValidTourDate(pricing, tourDateFromUrl)
					? tourDateFromUrl
					: tourFirstAvailabilityDateMap[tourId];
				const tourTimeFromUrl = getTourTimeFromUrl(location, tourId);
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
			id: id as string,
			requestArray: checkoutMetaData,
		};

		await store.dispatch(fetchCheckoutMetadata(metaDatarequest));

		tourIds.forEach((tourId: any, index: any) => {
			let tourSelectionQuery = {};
			const tourDateFromUrl = getTourDateFromUrl(location, tourId);
			const tourMinInventoryData = getCalendarInventories(
				store.getState(),
				id,
				tourId,
			);
			if (hasValidTourDate(tourMinInventoryData, tourDateFromUrl)) {
				const dateQueryParam = `${QUERY_PARAM.DATE}.${tourId}`;
				tourSelectionQuery = {
					[dateQueryParam]: tourDateFromUrl,
				};
				onTourDateChange({ id, date: tourDateFromUrl, tourId });

				const tourTimeFromUrl = getTourTimeFromUrl(location, tourId);
				if (
					hasValidTourTime(
						pricing,
						tourDateFromUrl,
						tourTimeFromUrl,
						tourId,
					)
				) {
					const timeQueryParam = `${QUERY_PARAM.TIME}.${tourId}`;
					tourSelectionQuery = {
						[dateQueryParam]: tourDateFromUrl,
						[timeQueryParam]: tourTimeFromUrl,
					};
					const time = getFirstAvailableTimeInTourDate(
						pricing,
						tourId,
						tourDateFromUrl,
						tourTimeFromUrl,
					);
					comboSubstep = COMBO_SUBSTEP.PAX_FIELDS;
					onTourTimeChange({ id, time, tourId });
					onTourSlotChange({ id, time, tourId });

					const tourPaxFromUrl = getTourPaxFromUrl(location, tourId);
					const people = getValidTourPax(
						pricing,
						variantId,
						Number(tourId),
						tourDateFromUrl,
						time,
						tourPaxFromUrl,
					);
					if (hasValidPax(people)) {
						tourSelectionQuery = {
							[dateQueryParam]: tourDateFromUrl,
							[timeQueryParam]: tourTimeFromUrl,
							...getSanitizedTourPaxQuery(people, tourId),
						};
						comboSubstep = COMBO_SUBSTEP.DATE_TIME;
						onTourPeopleChange({ id, pricing, people, tourId });
						if (
							Number(editVariantId) === Number(tourId) ||
							isEditFlow
						) {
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
				}
			}
			selectionQuery = {
				...selectionQuery,
				...tourSelectionQuery,
			};
		});

		calculatedLocationFromQuery = getBookingFlowRoutes({
			id,
			lang,
			query: selectionQuery,
			stage,
			source: 'index',
		});

		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			location,
			errorMessageToShow,
			isCombo,
			comboStep,
			comboSubstep,
			...experimentVariants,
		};
	}

	// Broadway SVG Flow
	if (isBroadwayProduct && isServer) {
		const tourMinInventoryData = getCalendarInventories(
			store.getState(),
			id,
		);
		if (hasValidDate(tourMinInventoryData, dateFromUrl)) {
			onDateChange({ id, date: dateFromUrl });
			if (hasValidTime(pricing, dateFromUrl, timeFromUrl)) {
				const time = getFirstAvailableTimeAcrossTours(
					pricing,
					dateFromUrl,
					timeFromUrl,
				);
				onTimeChange({ id, time });
				const people = getValidBroadwayPax(
					pricing,
					dateFromUrl,
					time,
					paxFromUrl,
				);
				if (hasValidPax(people)) {
					onPeopleChange({ id, pricing, people });
					if (
						hasValidVariant(pricing, variantId) &&
						hasValidTourUnderTime(
							pricing,
							dateFromUrl,
							time,
							tourIdFromUrl,
						)
					) {
						onVariantChange({ id, variantId });
						onTourChange({ id, tourId: tourIdFromUrl });
						calculatedLocationFromQuery =
							getCorrectRouteToBookingFlow(
								id,
								booking,
								{
									location,
									lang: lang,
									date: dateFromUrl,
									time,
									pax: getSanitizedPaxQuery(people),
									variantId,
									tourId: tourIdFromUrl,
								},
								product,
								deviceType,
							);
						return {
							helmetFunctions,
							calculatedLocationFromQuery,
							isServer,
							isCombo,
							errorMessageToShow,
							location,
							...experimentVariants,
						};
					}
					calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
						id,
						booking,
						{
							location,
							lang: lang,
							date: dateFromUrl,
							time,
							pax: getSanitizedPaxQuery(people),
						},
						product,
						deviceType,
					);
					return {
						helmetFunctions,
						calculatedLocationFromQuery,
						isServer,
						isCombo,
						errorMessageToShow,
						location,
						...experimentVariants,
					};
				}
				calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
					id,
					booking,
					{
						location,
						lang: lang,
						date: dateFromUrl,
						time,
					},
					product,
					deviceType,
				);
				return {
					helmetFunctions,
					calculatedLocationFromQuery,
					isServer,
					isCombo,
					errorMessageToShow,
					location,
					...experimentVariants,
				};
			}
			calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
				id,
				booking,
				{
					location,
					lang: lang,
					date: dateFromUrl,
				},
				product,
				deviceType,
			);
			return {
				helmetFunctions,
				calculatedLocationFromQuery,
				isServer,
				isCombo,
				errorMessageToShow,
				location,
				...experimentVariants,
			};
		}
		calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
			id,
			booking,
			{
				location,
				lang: lang,
			},
			product,
			deviceType,
		);
		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			isCombo,
			errorMessageToShow,
			location,
			...experimentVariants,
		};
	}

	// Mobile Routing
	if (isMobile && isDVTBookingFlow(product) && isServer && !isCombo) {
		if (hasValidVariant(pricing, variantId)) {
			onVariantChange({ id, variantId });
		}
		const tourMinInventoryData = getCalendarInventories(
			store.getState(),
			id,
		);
		if (hasValidDate(tourMinInventoryData, defaultSelectedDate)) {
			onDateChange({ id, date: defaultSelectedDate });
			if (hasValidTour(pricing, defaultSelectedDate, tourIdFromUrl)) {
				onTourChange({ id, tourId: tourIdFromUrl });
				if (
					hasValidTimeUnderTour(
						pricing,
						defaultSelectedDate,
						tourIdFromUrl,
						timeFromUrl,
					)
				) {
					const time = getFirstAvailableTimeInTour(
						pricing,
						defaultSelectedDate,
						tourIdFromUrl,
						timeFromUrl,
					);
					onTimeChange({ id, time });
					onSetBookingSlot({
						id,
						pricing,
						tourId: tourIdFromUrl,
						time,
					});
					if (isCheckoutPage) {
						await setCheckoutPageInfo(store, id);
					}
					const people = getValidPax(
						pricing,
						defaultSelectedDate,
						time,
						tourIdFromUrl,
						paxFromUrl,
						// @ts-expect-error TS(2554): Expected 5 arguments, but got 6.
						product,
					);
					if (hasValidPax(people)) {
						onPeopleChange({ id, pricing, people });
						// Valid: date, tourId, time, pax
						calculatedLocationFromQuery =
							getCorrectRouteToBookingFlow(
								id,
								booking,
								{
									location,
									lang,
									variantId,
									date: defaultSelectedDate,
									tourId: tourIdFromUrl,
									time,
									pax: getSanitizedPaxQuery(people),
								},
								product,
								deviceType,
							);
						return {
							helmetFunctions,
							calculatedLocationFromQuery,
							isServer,
							isCombo,
							errorMessageToShow,
							location,
							...experimentVariants,
						};
					}
					// Valid: date, tourId, time && Invalid: pax
					calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
						id,
						booking,
						{
							location,
							lang,
							variantId,
							date: defaultSelectedDate,
							tourId: tourIdFromUrl,
							time,
						},
						product,
						deviceType,
					);
					return {
						helmetFunctions,
						calculatedLocationFromQuery,
						isServer,
						isCombo,
						errorMessageToShow,
						location,
						...experimentVariants,
					};
				}
				// Valid: date, tourId && Invalid: time, pax
				calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
					id,
					booking,
					{
						location,
						lang,
						variantId,
						date: defaultSelectedDate,
						tourId: tourIdFromUrl,
					},
					product,
					deviceType,
				);
				return {
					helmetFunctions,
					calculatedLocationFromQuery,
					isServer,
					isCombo,
					errorMessageToShow,
					location,
					...experimentVariants,
				};
			}
			// Valid: date && Invalid: tourId, time, pax
			calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
				id,
				booking,
				{
					location,
					lang,
					variantId,
					date: defaultSelectedDate,
				},
				product,
				deviceType,
			);
			return {
				helmetFunctions,
				calculatedLocationFromQuery,
				isServer,
				isCombo,
				errorMessageToShow,
				location,
				...experimentVariants,
			};
		}
		calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
			id,
			booking,
			{
				location,
				lang: lang,
				variantId,
			},
			product,
			deviceType,
		);
		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			isCombo,
			errorMessageToShow,
			location,
			...experimentVariants,
		};
	}

	if (isServer && !isCombo) {
		if (hasValidVariant(pricing, variantId)) {
			onVariantChange({ id, variantId });
		}
		if (hasValidTour(pricing, defaultSelectedDate, tourIdFromUrl)) {
			onTourChange({ id, tourId: tourIdFromUrl });
		}

		const tourMinInventoryData = getCalendarInventories(
			store.getState(),
			id,
		);

		if (hasValidDate(tourMinInventoryData, defaultSelectedDate)) {
			onDateChange({ id, date: defaultSelectedDate });
			if (hasValidTime(pricing, defaultSelectedDate, timeFromUrl)) {
				const time = getFirstAvailableTimeAcrossTours(
					pricing,
					defaultSelectedDate,
					timeFromUrl,
				);
				onTimeChange({ id, time });
				if (
					hasValidTourTime(
						pricing,
						defaultSelectedDate,
						time,
						tourIdFromUrl,
					)
				) {
					onSetBookingSlot({
						id,
						pricing,
						tourId: tourIdFromUrl,
						time,
					});
					if (isCheckoutPage) {
						await setCheckoutPageInfo(store, id);
					}
					const people = getValidPax(
						pricing,
						defaultSelectedDate,
						time,
						tourIdFromUrl,
						paxFromUrl,
						// @ts-expect-error TS(2554): Expected 5 arguments, but got 6.
						product,
					);
					if (hasValidPax(people)) {
						onPeopleChange({ id, pricing, people });
						// Valid: date, time, tourId, pax
						calculatedLocationFromQuery =
							getCorrectRouteToBookingFlow(
								id,
								booking,
								{
									location,
									lang,
									variantId,
									date: defaultSelectedDate,
									time,
									isPaxOnSelectPage,
									tourId: tourIdFromUrl,
									pax: getSanitizedPaxQuery(people),
								},
								product,
								deviceType,
							);
						return {
							helmetFunctions,
							calculatedLocationFromQuery,
							isServer,
							isCombo,
							errorMessageToShow,
							location,
							...experimentVariants,
						};
					}
					// Valid: date, time, tourId && Invalid: pax
					calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
						id,
						booking,
						{
							location,
							lang,
							variantId,
							date: defaultSelectedDate,
							time,
							tourId: tourIdFromUrl,
							isPaxOnSelectPage,
						},
						product,
						deviceType,
					);
					return {
						helmetFunctions,
						calculatedLocationFromQuery,
						isServer,
						isCombo,
						errorMessageToShow,
						location,
						...experimentVariants,
					};
				}
				// Valid: date, time && Invalid: tourId, pax
				calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
					id,
					booking,
					{
						location,
						lang,
						variantId,
						date: defaultSelectedDate,
						time,
						isPaxOnSelectPage,
					},
					product,
					deviceType,
				);

				return {
					helmetFunctions,
					calculatedLocationFromQuery,
					isServer,
					isCombo,
					errorMessageToShow,
					location,
					...experimentVariants,
				};
			}
			// Valid: date && Invalid: time, tourId, pax
			calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
				id,
				booking,
				{
					location,
					lang: lang,
					variantId,
					date: defaultSelectedDate,
					isPaxOnSelectPage,
				},
				product,
				deviceType,
			);
			return {
				helmetFunctions,
				calculatedLocationFromQuery,
				isServer,
				isCombo,
				errorMessageToShow,
				location,
				...experimentVariants,
			};
		}
		calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
			id,
			booking,
			{
				location,
				lang: lang,
				variantId,
				isPaxOnSelectPage,
				airportTransferQuoteId: airportTransferQuoteIdFromQuery,
			},
			product,
			deviceType,
		);

		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			isCombo,
			errorMessageToShow,
			location,
			...experimentVariants,
		};
	}

	// No query params -> Send the user to first stage of flow
	if (isServer) {
		calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
			id,
			booking,
			{
				location,
				lang,
			},
			product,
			deviceType,
		);
	}
	if (isCheckoutPage) {
		await setCheckoutPageInfo(store, id);
	}

	return {
		helmetFunctions,
		cookies,
		calculatedLocationFromQuery,
		isServer,
		isCombo,
		errorMessageToShow,
		location,
		pricing,
		...experimentVariants,
	};
};

export default BookingFlow;
