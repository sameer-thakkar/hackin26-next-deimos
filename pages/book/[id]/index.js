import React from 'react';
import { strings } from 'Constants/strings';
import { fromJS } from 'immutable';
import cookie from 'nookies';
import { useDispatch } from 'react-redux';
import BookingFlowData from 'Containers/common/bookingFlowData';
import BookingFlowRoute from 'Containers/common/bookingFlowRoute';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	COMBO_SUBSTEP,
	COOKIE,
	FIELD_LEVEL,
	FIELD_NAME,
	INITIAL_INVENTORY_DATE_RANGE,
	INSTANT_CHECKOUT_TOUR_IDS,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { fetchCities } from 'Thunks/city';
import { fetchProduct } from 'Thunks/product';
import {
	resetBookingStore,
	setBookingDate,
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
} from 'Actions/booking';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { fetchPricing } from 'Thunks/pricing';
import { renderError } from 'Server/errors';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { fetchingStatus } from 'Reducers/fetch';
import { bookings, checkoutExtraInformation, seatSVGs } from 'Reducers/booking';
import { paymentCard } from 'Reducers/paymentCard';
import {
	orderDetails,
	orderList,
	orderStatusConfirmation,
} from 'Reducers/order';
import { paymentGatewayStore } from 'Reducers/paymentGateway';
import { ticketStore } from 'Reducers/ticket';
import { pricingStore } from 'Reducers/pricing';
import { slotsStore } from 'Reducers/slots';
import { applePayStore } from 'Reducers/applePay';
import { thunkErrorStore } from 'Reducers/thunkErrors';
import { ugcUploads } from 'Reducers/ugcUploads';
import { userGeoLocation } from 'Reducers/userGeoLocation';
import { selectedSeatsValidationDetails } from 'Reducers/selectedSeatsValidation';
import { discountedFutures } from 'Reducers/discountedFutures';
import { creditsDiscountedSlabs } from 'Reducers/creditsDiscountedSlabs';
import { injectReducers, withReducers } from 'Store/injectReducers';
import {
	getBooking,
	getPricing,
	getProduct,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
} from 'Utils/stateUtils';
import {
	getCouponCodeFromUrl,
	getCurrentUrl,
	getDateFromUrl,
	getErrorMessageFromUrl,
	getInstantCheckoutFromUrl,
	getLocationObjectFromRouter,
	getPaxFromUrl,
	getSanitizedPaxQuery,
	getSanitizedTourPaxQuery,
	getSourcePiidFromUrl,
	getTimeFromUrl,
	getTourDateFromUrl,
	getTourFromUrl,
	getTourPaxFromUrl,
	getTourTimeFromUrl,
	getVariantFromUrl,
	isNumericProductId,
} from 'Utils/urlUtils';
import {
	getAvailableVariants,
	getProductMetaDescription,
	getProductPageTitle,
	getURLSlugForEntity,
	hasComboVariants,
	isMultiVariantComboProduct,
} from 'Utils/productUtils';
import {
	checkVariantIdValidity,
	getBookingFlowRoutes,
	getCorrectRouteToBookingFlow,
	getFirstAvailableTimeAcrossTours,
	getFirstAvailableTimeInTour,
	getFirstAvailableTimeInTourDate,
	getFlowType,
	getValidPax,
	getValidTourPax,
	hasValidDate,
	hasValidPax,
	hasValidPricingInLimitedInventoryData,
	hasValidSourcePiid,
	hasValidTime,
	hasValidTimeUnderTour,
	hasValidTour,
	hasValidTourDate,
	hasValidTourTime,
	hasValidTourUnderTime,
	hasValidVariant,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { isDateParamsWithinRange } from 'Utils/dateUtils';
import { read, write } from 'Utils/localStoreUtils';
import { fetchItineraryDetails } from 'Thunks/itinerary';

const getSelectionInfoFromUrl = location => ({
	dateFromUrl: getDateFromUrl(location),
	timeFromUrl: getTimeFromUrl(location),
	tourFromUrl: getTourFromUrl(location),
	variantFromUrl: getVariantFromUrl(location),
	paxFromUrl: getPaxFromUrl(location),
	couponCodeFromUrl: getCouponCodeFromUrl(location),
	sourcePiidFromUrl: getSourcePiidFromUrl(location),
	instantCheckout: getInstantCheckoutFromUrl(location),
});

const BookingFlow = props => {
	const {
		calculatedLocationFromQuery,
		isServer,
		errorMessageToShow,
		helmetFunctions,
		location,
		isCombo,
		comboStep,
		comboSubstep,
	} = props;
	const dispatch = useDispatch();
	const {
		query: { id, time, date },
	} = location;
	const { instantCheckout, variantFromUrl } = getSelectionInfoFromUrl(
		location,
	);
	React.useEffect(() => {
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
	return (
		<>
			<HelmetUtilities {...helmetFunctions} />
			<BookingFlowData {...props} variantId={variantFromUrl}>
				<BookingFlowRoute
					calculatedLocationFromQuery={calculatedLocationFromQuery}
					isServer={isServer}
					errorMessageToShow={errorMessageToShow}
					isCombo={isCombo}
					comboStep={comboStep}
					comboSubstep={comboSubstep}
				/>
			</BookingFlowData>
		</>
	);
};

BookingFlow.getInitialProps = async ctx => {
	const { store, query, pathname, req, asPath, res, localizedStrings } = ctx;
	const { id, lang, [QUERY_PARAM.EDIT_VARIANT_ID]: editVariantId } = query;
	const cookies = req ? fromJS(cookie.get(ctx)) : fromJS(cookie.get());
	const isServer = !!req;
	if (query[COOKIE.SELECT_SCREEN_VARIANT]) {
		cookie.set(
			ctx,
			COOKIE.SELECT_SCREEN_VARIANT,
			query[COOKIE.SELECT_SCREEN_VARIANT],
			{
				httpOnly: false,
				path: '/',
			},
		);
	}
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	if (!isNumericProductId(id)) {
		renderError(res, 404);
	}

	injectReducers(store, reducers);

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	let isDigitalExperienceCity;
	/*
	 *
	 * Data required by all the components in booking flow
	 *
	 */
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const {
		dateFromUrl,
		timeFromUrl,
		tourFromUrl,
		variantFromUrl,
		paxFromUrl,
		sourcePiidFromUrl,
		instantCheckout,
	} = getSelectionInfoFromUrl(location);
	let pricing;
	if (isServer) {
		await Promise.all([
			store.dispatch(fetchProduct({ id, lang, req })),
			store.dispatch(resetBookingStore({ id })),
			store.dispatch(changePage(PAGE_TYPE.BOOKING)),
			store.dispatch(fetchCities()),
		]).then(() => {
			store.dispatch(
				changeCity({
					cityCode: getProduct(store.getState(), id)?.getIn([
						'city',
						'code',
					]),
				}),
			);
		});
		if (instantCheckout) {
			store.dispatch(setInstantCheckoutType({ id }));
		}

		isDigitalExperienceCity = isDigitalExperienceCityfromStateUtils(
			store.getState(),
		);
		if (!isDigitalExperienceCity) {
			const product = getProduct(store.getState(), id);
			const isVariantFromUrlValid = checkVariantIdValidity(
				product,
				variantFromUrl,
			);
			await Promise.all([
				store.dispatch(
					fetchPricing({
						productId: id,
						lang,
						...(isVariantFromUrlValid && {
							variantId: variantFromUrl,
						}),
						// when no date has been requested for (eg. MB flows)
						// fetch limited inventory to fasten ssr
						inventoryDateLimit:
							!dateFromUrl ||
							(dateFromUrl &&
								isDateParamsWithinRange(
									INITIAL_INVENTORY_DATE_RANGE,
									dateFromUrl,
								)),
					}),
				),
			]);
			pricing = getPricing(store.getState(), id);
			// Check for the relevant data in the store for the requested date params
			if (
				!hasValidDate(pricing, dateFromUrl) ||
				(!dateFromUrl &&
					!hasValidPricingInLimitedInventoryData(pricing))
			) {
				await Promise.all([
					store.dispatch(
						fetchPricing({
							productId: id,
							lang,
							...(isVariantFromUrlValid && {
								variantId: variantFromUrl,
							}),
						}),
					),
				]);
			}
			pricing = getPricing(store.getState(), id);
		}
	}

	const helmetFunctions = {
		title: getProductPageTitle(getProduct(store.getState(), id)),
		canonicalUrl: getURLSlugForEntity({
			product: getProduct(store.getState(), id),
			paramLang: lang,
		}),
		metaDescription: getProductMetaDescription(
			getProduct(store.getState(), id),
		),
		isNoIndex: true,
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
	const product = getProduct(store.getState(), id);
	const isMultiVariant = isMultiVariantComboProduct(product);
	const onVariantChange = ({ id, variantId }) =>
		store.dispatch(
			setBookingVariantId({ id, variantId: Number(variantId) }, false),
		);
	const onDateChange = ({ id, date }) => {
		store.dispatch(setBookingDate({ id, date }, false));
	};
	const onTimeChange = ({ id, time }) =>
		store.dispatch(setBookingTime({ id, time }, false));
	const onTourChange = ({ id, tourId }) =>
		store.dispatch(setBookingTourId({ id, tourId: Number(tourId) }, false));
	const onPeopleChange = ({ id, pricing, people }) =>
		store.dispatch(setBookingPeople({ id, pricing, people }, false));
	const onTourTimePresentInUrl = ({ id, pricing, time, tourId }) =>
		store.dispatch(
			setBookingSlot({ id, time, pricing, tourId: Number(tourId) }),
		);
	const onTourDateChange = ({ id, date, tourId }) =>
		store.dispatch(setTourDate({ id, date, tourId }, false));
	const onTourTimeChange = ({ id, time, tourId }) => {
		store.dispatch(setTourTime({ id, time, tourId }, false));
	};
	const onTourSlotChange = ({ id, time, tourId }) => {
		store.dispatch(
			setTourSlot({
				id,
				time,
				pricing,
				tourId: parseInt(tourId, 10),
			}),
		);
	};
	const onTourPeopleChange = ({ id, pricing, people, tourId }) =>
		store.dispatch(setTourPeople({ id, pricing, people, tourId }, false));
	const getItineraryDetails = (lang, piid, callback) =>
		store.dispatch(fetchItineraryDetails(lang, piid, callback));

	let variantId = variantFromUrl;
	// Auto-select Variant in case of single variant product
	if (!isMultiVariant && hasComboVariants(product)) {
		variantId = getAvailableVariants(product)?.first()?.get('id');
		onVariantChange({ id, variantId });
	}
	const isCombo = isComboVariant(pricing, variantId);

	const onBookingStoreDataFetch = () => {
		const {
			id,
			selectedVariantId,
			selectedDate,
			selectedTime,
			selectedTourId,
			groupSize,
			selectionMap,
		} = booking;
		const people = {
			groupSize,
			selectionMap,
		};
		const errorMessageFromURL = getErrorMessageFromUrl(location);
		if (errorMessageFromURL) {
			errorMessageToShow = errorMessageFromURL;
		}
		calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
			id,
			getPricing(store.getState(), id),
			getBooking(store.getState(), id),
			{
				location,
				lang,
				variantId: selectedVariantId,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				pax: getSanitizedPaxQuery(people),
			},
			isServer,
			res,
		);
		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			isCombo,
			errorMessageToShow,
			location,
		};
	};

	// 3DS  Failure
	if (isServer && hasValidSourcePiid(sourcePiidFromUrl)) {
		getItineraryDetails(lang, sourcePiidFromUrl, onBookingStoreDataFetch);
	}

	if (isMultiVariant && !hasValidVariant(pricing, variantId)) {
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
		};
	}

	if (isCombo && isServer) {
		let selectionQuery = {};
		const { tourIds, tours } = pricing;
		if (hasValidVariant(pricing, variantId)) {
			selectionQuery = {
				[QUERY_PARAM.VARIANT_ID]: variantId,
			};
			onVariantChange({ id, variantId });
		}
		const tourCount = tourIds.size;
		let stage = BOOKING_FLOW_STAGE.SELECT;
		let comboStep = 1;
		let comboSubstep = COMBO_SUBSTEP.DATE_TIME;
		let isEditFlow = false;
		const customFieldTourIndex =
			tours?.findIndex(tour =>
				tour
					?.get('userFields')
					.some(
						userField =>
							(userField?.get('name') === FIELD_NAME.CUSTOM ||
								userField?.get('level') ===
									FIELD_LEVEL.ALL_CUSTOMER) &&
							userField?.get('required'),
					),
			) ?? -1;

		tourIds.forEach((tourId, index) => {
			let tourSelectionQuery = {};
			const tourDateFromUrl = getTourDateFromUrl(location, tourId);
			if (hasValidTourDate(pricing, tourDateFromUrl, tourId)) {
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
						if (
							comboStep === tourCount &&
							customFieldTourIndex === -1
						) {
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
		if (customFieldTourIndex !== -1) {
			comboStep = Math.min(comboStep, customFieldTourIndex + 1);
		}

		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			location,
			errorMessageToShow,
			isCombo,
			comboStep,
			comboSubstep,
		};
	}

	// Mobile Routing
	if (
		!PlatformUtils.isDesktop() &&
		getFlowType(pricing) === BOOKING_FLOW_TYPE.NORMAL &&
		isServer &&
		!isCombo &&
		!isDigitalExperienceCity
	) {
		if (hasValidVariant(pricing, variantId)) {
			onVariantChange({ id, variantId });
		}
		if (hasValidDate(pricing, dateFromUrl)) {
			onDateChange({ id, date: dateFromUrl });
			if (hasValidTour(pricing, dateFromUrl, tourFromUrl)) {
				onTourChange({ id, tourId: tourFromUrl });
				if (
					hasValidTimeUnderTour(
						pricing,
						dateFromUrl,
						tourFromUrl,
						timeFromUrl,
					)
				) {
					const time = getFirstAvailableTimeInTour(
						pricing,
						dateFromUrl,
						tourFromUrl,
						timeFromUrl,
					);
					onTimeChange({ id, time });
					onTourTimePresentInUrl({
						id,
						pricing,
						tourId: tourFromUrl,
						time,
					});
					const people = getValidPax(
						pricing,
						cookies,
						dateFromUrl,
						time,
						tourFromUrl,
						paxFromUrl,
						product,
					);
					if (hasValidPax(people)) {
						onPeopleChange({ id, pricing, people });
						// Valid: date, tourId, time, pax
						calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
							id,
							pricing,
							booking,
							{
								location,
								lang,
								variantId,
								date: dateFromUrl,
								tourId: tourFromUrl,
								time,
								pax: getSanitizedPaxQuery(people),
							},
							isServer,
							res,
						);
						return {
							helmetFunctions,
							calculatedLocationFromQuery,
							isServer,
							isCombo,
							errorMessageToShow,
							location,
						};
					}
					// Valid: date, tourId, time && Invalid: pax
					calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
						id,
						pricing,
						booking,
						{
							location,
							lang,
							variantId,
							date: dateFromUrl,
							tourId: tourFromUrl,
							time,
						},
						isServer,
						res,
					);
					return {
						helmetFunctions,
						calculatedLocationFromQuery,
						isServer,
						isCombo,
						errorMessageToShow,
						location,
					};
				}
				// Valid: date, tourId && Invalid: time, pax
				calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
					id,
					pricing,
					booking,
					{
						location,
						lang,
						variantId,
						date: dateFromUrl,
						tourId: tourFromUrl,
					},
				);
				return {
					helmetFunctions,
					calculatedLocationFromQuery,
					isServer,
					isCombo,
					errorMessageToShow,
					location,
				};
			}
			// Valid: date && Invalid: tourId, time, pax
			calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
				id,
				pricing,
				booking,
				{
					location,
					lang,
					variantId,
					date: dateFromUrl,
				},
			);
			return {
				helmetFunctions,
				calculatedLocationFromQuery,
				isServer,
				isCombo,
				errorMessageToShow,
				location,
			};
		}
		calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
			id,
			pricing,
			booking,
			{
				location,
				lang: lang,
				variantId,
			},
			isServer,
			res,
		);
		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			isCombo,
			errorMessageToShow,
			location,
		};
	}

	if (isServer && !isCombo && !isDigitalExperienceCity) {
		if (hasValidVariant(pricing, variantId)) {
			onVariantChange({ id, variantId });
		}
		if (hasValidDate(pricing, dateFromUrl)) {
			onDateChange({ id, date: dateFromUrl });
			if (hasValidTime(pricing, dateFromUrl, timeFromUrl)) {
				const time = getFirstAvailableTimeAcrossTours(
					pricing,
					dateFromUrl,
					timeFromUrl,
				);
				onTimeChange({ id, time });
				if (
					hasValidTourUnderTime(
						pricing,
						dateFromUrl,
						time,
						tourFromUrl,
					)
				) {
					onTourChange({ id, tourId: tourFromUrl });
					onTourTimePresentInUrl({
						id,
						pricing,
						tourId: tourFromUrl,
						time,
					});
					const people = getValidPax(
						pricing,
						cookies,
						dateFromUrl,
						time,
						tourFromUrl,
						paxFromUrl,
						product,
					);
					if (hasValidPax(people)) {
						onPeopleChange({ id, pricing, people });
						// Valid: date, time, tourId, pax
						calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
							id,
							pricing,
							booking,
							{
								location,
								lang,
								variantId,
								date: dateFromUrl,
								time,
								tourId: tourFromUrl,
								pax: getSanitizedPaxQuery(people),
							},
							isServer,
							res,
						);
						return {
							helmetFunctions,
							calculatedLocationFromQuery,
							isServer,
							isCombo,
							errorMessageToShow,
							location,
						};
					}
					// Valid: date, time, tourId && Invalid: pax
					calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
						id,
						pricing,
						booking,
						{
							location,
							lang,
							variantId,
							date: dateFromUrl,
							time,
							tourId: tourFromUrl,
						},
						isServer,
						res,
					);
					return {
						helmetFunctions,
						calculatedLocationFromQuery,
						isServer,
						isCombo,
						errorMessageToShow,
						location,
					};
				}
				// Valid: date, time && Invalid: tourId, pax
				calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
					id,
					pricing,
					booking,
					{
						location,
						lang,
						variantId,
						date: dateFromUrl,
						time,
					},
					isServer,
					res,
				);
				return {
					helmetFunctions,
					calculatedLocationFromQuery,
					isServer,
					isCombo,
					errorMessageToShow,
					location,
				};
			}
			// Valid: date && Invalid: time, tourId, pax
			calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
				id,
				pricing,
				booking,
				{
					location,
					lang: lang,
					variantId,
					date: dateFromUrl,
				},
				isServer,
				res,
			);
			return {
				helmetFunctions,
				calculatedLocationFromQuery,
				isServer,
				isCombo,
				errorMessageToShow,
				location,
			};
		}
		calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
			id,
			pricing,
			booking,
			{
				location,
				lang: lang,
				variantId,
			},
			isServer,
			res,
		);
		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			isCombo,
			errorMessageToShow,
			location,
		};
	}

	// No query params -> Send the user to first stage of flow
	if (isServer) {
		calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
			id,
			pricing,
			booking,
			{
				location,
				lang,
			},
			isServer,
			res,
		);
	}
	return {
		helmetFunctions,
		calculatedLocationFromQuery,
		isServer,
		isCombo,
		errorMessageToShow,
		location,
	};
};

const reducers = {
	productStore,
	productList,
	bookings,
	paymentCard,
	seatSVGs,
	fetchingStatus,
	similarProductStore,
	orderList,
	orderDetails,
	orderStatusConfirmation,
	paymentGatewayDetails: paymentGatewayStore,
	ticketStore,
	pricingStore,
	slotsStore,
	applePayStore,
	checkoutExtraInformation,
	thunkErrorStore,
	ugcUploads,
	userGeoLocation,
	selectedSeatsValidationDetails,
	discountedFutures,
	creditsDiscountedSlabs,
};

export default withReducers(BookingFlow, reducers);
