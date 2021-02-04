/* Node Dependencies */
import React from 'react';
import { strings } from 'Constants/strings';
import { fromJS } from 'immutable';
import cookie from 'nookies';
import { useDispatch } from 'react-redux';
/* Components/Containers */
import BookingFlowData from 'Containers/common/bookingFlowData';
import BookingFlowRoute from 'Containers/common/bookingFlowRoute';
/* Constants */
import {
	BOOKING_FLOW_TYPE,
	INITIAL_INVENTORY_DATE_RANGE,
	INSTANT_CHECKOUT_TOUR_IDS,
	PAGE_TYPE,
} from 'Constants/constants';
/* Redux Store/Thunks/Actions */
import { fetchCities } from 'Thunks/city';
import { fetchProduct } from 'Thunks/product';
import {
	resetBookingStore,
	setBookingDate,
	setBookingPeople,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setInstantCheckoutType,
} from 'Actions/booking';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { fetchPricing } from 'Thunks/pricing';
import { renderError } from 'Server/errors';
import {
	setProductTypeAsDiscountedFuture,
	setProductTypeAsSingleVariantDiscountedFuture,
} from 'Actions/discountedFutures';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { fetchingStatus } from 'Reducers/fetch';
import { bookings, checkoutExtraInformation, seatSVGs } from 'Reducers/booking';
import { paymentCard } from 'Reducers/paymentCard';
import {
	orderDetails,
	orderStatus,
	orderStatusConfirmation,
} from 'Reducers/orderStatus';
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
/* Utilities */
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
	getDiscountedFuturesBoolFromUrl,
	getErrorMessageFromUrl,
	getInstantCheckoutFromUrl,
	getLocationObjectFromRouter,
	getPaxFromUrl,
	getSanitizedPaxQuery,
	getSourcePiidFromUrl,
	getTimeFromUrl,
	getVariantFromUrl,
	isNumericProductId,
} from 'Utils/urlUtils';
import {
	getProductMetaDescription,
	getProductPageTitle,
	getURLSlugForEntity,
} from 'Utils/productUtils';
import {
	getCorrectRouteToBookingFlow,
	getDiscountedFuturesTours,
	getFirstAvailableTimeAcrossVariants,
	getFirstAvailableTimeInVariant,
	getFlowType,
	getValidPax,
	hasValidDate,
	hasValidPax,
	hasValidPricingInLimitedInventoryData,
	hasValidSourcePiid,
	hasValidTime,
	hasValidTimeUnderVariant,
	hasValidVariant,
	hasValidVariantUnderTime,
} from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import { takeOutKeys } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import { isDateParamsWithinRange } from 'Utils/dateUtils';
import { write, read } from 'Utils/localStoreUtils';

const getSelectionInfoFromUrl = location => ({
	dateFromUrl: getDateFromUrl(location),
	timeFromUrl: getTimeFromUrl(location),
	variantFromUrl: getVariantFromUrl(location),
	paxFromUrl: getPaxFromUrl(location),
	couponCodeFromUrl: getCouponCodeFromUrl(location),
	sourcePiidFromUrl: getSourcePiidFromUrl(location),
	isDiscountedFutures: getDiscountedFuturesBoolFromUrl(location),
	instantCheckout: getInstantCheckoutFromUrl(location),
});

const BookingFlow = props => {
	const {
		calculatedLocationFromQuery,
		isServer,
		errorMessageToShow,
		helmetFunctions,
		location,
	} = props;
	const dispatch = useDispatch();
	const {
		query: { id, time, date },
	} = location;
	const { instantCheckout } = getSelectionInfoFromUrl(location);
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
	}, []);
	return (
		<>
			<HelmetUtilities {...helmetFunctions} />
			<BookingFlowData {...props}>
				<BookingFlowRoute
					calculatedLocationFromQuery={calculatedLocationFromQuery}
					isServer={isServer}
					errorMessageToShow={errorMessageToShow}
				/>
			</BookingFlowData>
		</>
	);
};

BookingFlow.getInitialProps = async ctx => {
	const { store, query, pathname, req, asPath, res, localizedStrings } = ctx;
	const { id, lang } = query;
	const cookies = req ? fromJS(cookie.get(ctx)) : fromJS(cookie.get());
	const isServer = !!req;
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
		variantFromUrl,
		paxFromUrl,
		sourcePiidFromUrl,
		isDiscountedFutures,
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
					cityCode: getProduct(store.getState(), id).getIn([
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
			await Promise.all([
				store.dispatch(
					fetchPricing({
						productId: id,
						lang,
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
				(dateFromUrl && !hasValidDate(pricing, dateFromUrl)) ||
				(!dateFromUrl &&
					!hasValidPricingInLimitedInventoryData(pricing))
			) {
				await Promise.all([
					store.dispatch(
						fetchPricing({
							productId: id,
							lang,
						}),
					),
				]);
			}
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

	// All data variable required for routing
	let calculatedLocationFromQuery = null;
	let errorMessageToShow = null;
	pricing = getPricing(store.getState(), id);
	const booking = getBooking(store.getState(), id);
	const product = getProduct(store.getState(), id);
	const onDateChange = ({ id, date }) =>
		store.dispatch(setBookingDate({ id, date }, false));
	const onTimeChange = ({ id, time }) =>
		store.dispatch(setBookingTime({ id, time }, false));
	const onVariantChange = ({ id, variantId }) =>
		store.dispatch(
			setBookingTourId({ id, tourId: Number(variantId) }, false),
		);
	const onPeopleChange = ({ id, pricing, people }) =>
		store.dispatch(setBookingPeople({ id, pricing, people }, false));
	const onVariantTimePresentInUrl = ({ id, pricing, time, variantId }) =>
		store.dispatch(
			setBookingSlot({ id, time, pricing, tourId: Number(variantId) }),
		);
	const onVariantClick = (id, time, pricing, variantId) => {
		store.dispatch(
			setBookingTourId({ id, tourId: parseInt(variantId, 10) }, false),
		);
		store.dispatch(
			setBookingSlot({
				id,
				time,
				pricing,
				tourId: parseInt(variantId, 10),
			}),
		);
	};
	const onSetProductTypeAsDiscountedFuture = () =>
		store.dispatch(setProductTypeAsDiscountedFuture());
	const onSetSingleVariantDiscountedFutures = () =>
		store.dispatch(setProductTypeAsSingleVariantDiscountedFuture());

	// Discounted Futures
	let isSingleVariantDiscountedFutures = false;
	let discountedFuturesTours;
	if (pricing && isDiscountedFutures) {
		const { tourMap } = pricing;
		discountedFuturesTours = getDiscountedFuturesTours(tourMap);
		isSingleVariantDiscountedFutures =
			discountedFuturesTours && discountedFuturesTours.size === 1;
	}
	if (isDiscountedFutures) {
		onSetProductTypeAsDiscountedFuture();
	}

	if (
		pricing &&
		isSingleVariantDiscountedFutures &&
		!asPath.includes('checkout')
	) {
		onSetSingleVariantDiscountedFutures();
		let inventory = null;
		const { inventoryMap } = pricing;
		const discountedFuturesKey = takeOutKeys(discountedFuturesTours)[0];
		inventoryMap.forEach(inv => {
			if (inv.has(discountedFuturesKey)) {
				inventory = inv.getIn([discountedFuturesKey, 0]);
				return false;
			}
			return true;
		});
		const { startDate, startTime } = inventory;
		onDateChange({ id, date: startDate });
		onTimeChange({ id, time: startTime });
		onVariantClick(id, startTime, pricing, discountedFuturesKey);
		calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
			id,
			pricing,
			booking,
			{
				location,
				lang,
				date: startDate,
				time: startTime,
				variantId: discountedFuturesKey,
				isDiscountedFutures: '1',
			},
			isServer,
			res,
		);
		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			errorMessageToShow,
			location,
		};
	}

	// 3DS  Failure
	if (isServer) {
		if (hasValidSourcePiid(sourcePiidFromUrl)) {
			const errorMessageFromURL = getErrorMessageFromUrl(location);
			if (errorMessageFromURL) {
				errorMessageToShow = errorMessageFromURL;
			}
		}
	}

	// Mobile Routing
	if (
		!PlatformUtils.isDesktop() &&
		getFlowType(pricing) === BOOKING_FLOW_TYPE.NORMAL &&
		isServer &&
		!isDigitalExperienceCity
	) {
		//  Mobile Routing
		if (hasValidDate(pricing, dateFromUrl)) {
			onDateChange({ id, date: dateFromUrl });
			if (hasValidVariant(pricing, dateFromUrl, variantFromUrl)) {
				onVariantChange({ id, variantId: variantFromUrl });
				if (
					hasValidTimeUnderVariant(
						pricing,
						dateFromUrl,
						variantFromUrl,
						timeFromUrl,
					)
				) {
					const time = getFirstAvailableTimeInVariant(
						pricing,
						dateFromUrl,
						variantFromUrl,
						timeFromUrl,
					);
					onTimeChange({ id, time });
					onVariantTimePresentInUrl({
						id,
						pricing,
						variantId: variantFromUrl,
						time,
					});
					const people = getValidPax(
						pricing,
						cookies,
						dateFromUrl,
						time,
						variantFromUrl,
						paxFromUrl,
						product,
					);
					if (hasValidPax(people)) {
						onPeopleChange({ id, pricing, people });
						// Valid: date, variantId, time, pax
						calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
							id,
							pricing,
							booking,
							{
								location,
								lang,
								date: dateFromUrl,
								variantId: variantFromUrl,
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
							errorMessageToShow,
							location,
						};
					}
					// Valid: date, variantId, time && Invalid: pax
					calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
						id,
						pricing,
						booking,
						{
							location,
							lang,
							date: dateFromUrl,
							variantId: variantFromUrl,
							time,
						},
						isServer,
						res,
					);
					return {
						helmetFunctions,
						calculatedLocationFromQuery,
						isServer,
						errorMessageToShow,
						location,
					};
				}
				// Valid: date, variantId && Invalid: time, pax
				calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
					id,
					pricing,
					booking,
					{
						location,
						lang,
						date: dateFromUrl,
						variantId: variantFromUrl,
					},
				);
				return {
					helmetFunctions,
					calculatedLocationFromQuery,
					isServer,
					errorMessageToShow,
					location,
				};
			}
			// Valid: date && Invalid: variantId, time, pax
			calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
				id,
				pricing,
				booking,
				{
					location,
					lang,
					date: dateFromUrl,
				},
			);
			return {
				helmetFunctions,
				calculatedLocationFromQuery,
				isServer,
				errorMessageToShow,
				location,
			};
		}
	}

	if (isServer && !isDigitalExperienceCity) {
		if (hasValidDate(pricing, dateFromUrl)) {
			onDateChange({ id, date: dateFromUrl });
			if (hasValidTime(pricing, dateFromUrl, timeFromUrl)) {
				const time = getFirstAvailableTimeAcrossVariants(
					pricing,
					dateFromUrl,
					timeFromUrl,
				);
				onTimeChange({ id, time });
				if (
					hasValidVariantUnderTime(
						pricing,
						dateFromUrl,
						time,
						variantFromUrl,
					)
				) {
					onVariantChange({ id, variantId: variantFromUrl });
					onVariantTimePresentInUrl({
						id,
						pricing,
						variantId: variantFromUrl,
						time,
					});
					const people = getValidPax(
						pricing,
						cookies,
						dateFromUrl,
						time,
						variantFromUrl,
						paxFromUrl,
						product,
					);
					if (hasValidPax(people)) {
						onPeopleChange({ id, pricing, people });
						// Valid: date, time, variantId, pax
						calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
							id,
							pricing,
							booking,
							{
								location,
								lang,
								date: dateFromUrl,
								time,
								variantId: variantFromUrl,
								pax: getSanitizedPaxQuery(people),
							},
							isServer,
							res,
						);
						return {
							helmetFunctions,
							calculatedLocationFromQuery,
							isServer,
							errorMessageToShow,
							location,
						};
					}
					// Valid: date, time, variantId && Invalid: pax
					calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
						id,
						pricing,
						booking,
						{
							location,
							lang,
							date: dateFromUrl,
							time,
							variantId: variantFromUrl,
						},
						isServer,
						res,
					);
					return {
						helmetFunctions,
						calculatedLocationFromQuery,
						isServer,
						errorMessageToShow,
						location,
					};
				}
				// Valid: date, time && Invalid: variantId, pax
				calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
					id,
					pricing,
					booking,
					{
						location,
						lang,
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
					errorMessageToShow,
					location,
				};
			}
			// Valid: date && Invalid: time, variantId, pax
			calculatedLocationFromQuery = getCorrectRouteToBookingFlow(
				id,
				pricing,
				booking,
				{
					location,
					lang: lang,
					date: dateFromUrl,
				},
				isServer,
				res,
			);
			return {
				helmetFunctions,
				calculatedLocationFromQuery,
				isServer,
				errorMessageToShow,
				location,
			};
		}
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
		return {
			helmetFunctions,
			calculatedLocationFromQuery,
			isServer,
			errorMessageToShow,
			location,
		};
	}
	return {
		helmetFunctions,
		calculatedLocationFromQuery,
		isServer,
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
	orderStatus,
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
