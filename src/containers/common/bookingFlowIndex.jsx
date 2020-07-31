import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import PageLoader from 'Components/common/pageLoader';
import NotSupportedPopUp from 'Components/common/notSupportedBrowser';
import {
	setAutoAppliedCoupon,
	setBookingDate,
	setBookingPeople,
	setBookingSeatMap,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
} from 'Actions/booking';
import {
	bookingFlowPush,
	getDiscountedFuturesTours,
	getFirstAvailableTimeAcrossVariants,
	getFirstAvailableTimeInVariant,
	getFlowType,
	getValidPax,
	hasValidCouponCode,
	hasValidDate,
	hasValidPax,
	hasValidSourcePiid,
	hasValidTime,
	hasValidTimeUnderVariant,
	hasValidVariant,
	hasValidVariantUnderTime,
	isSeatmap,
	replaceRouteToBookingFlow,
} from 'Utils/bookingFlowUtils';
import {
	getCouponCodeFromUrl,
	getDateFromUrl,
	getDiscountedFuturesBoolFromUrl,
	getLocationObjectFromRouter,
	getPaxFromUrl,
	getSanitizedPaxQuery,
	getSourceFromUrl,
	getSourcePiidFromUrl,
	getTimeFromUrl,
	getVariantFromUrl,
} from 'Utils/urlUtils';
import { checkIfIE } from 'Utils/browserDetectionUtils';
import StateUtils from 'Utils/stateUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	PLATFORM,
} from 'Constants/constants';
import { fetchItineraryDetails } from 'Thunks/itinerary';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import LocalStore from 'Utils/localStoreUtils';
import {
	setProductTypeAsDiscountedFuture,
	setProductTypeAsSingleVariantDiscountedFuture,
} from 'Actions/discountedFutures';
import Gen from 'Utils/gen';
import Booking from 'Models/booking';

class BookingIndexScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onDateChange: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		onVariantChange: PropTypes.func.isRequired,
		onVariantTimePresentInUrl: PropTypes.func.isRequired,
		onVariantClick: PropTypes.func.isRequired,
		onPeopleChange: PropTypes.func.isRequired,
		onFetchBreakup: PropTypes.func.isRequired,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
		onSetAutoAppliedCoupon: PropTypes.func.isRequired,
		onFetchItineraryDetails: PropTypes.func.isRequired,
		onSetProductTypeAsDiscountedFuture: PropTypes.func,
		onSetSingleVariantDiscountedFutures: PropTypes.func,
		cookies: PropTypes.object.isRequired,
		selectedDate: PropTypes.string,
		selectedTime: PropTypes.string,
		selectedTourId: PropTypes.string,
		selectionMap: PropTypes.object,
		groupSize: PropTypes.number,
	};

	state = {
		triedAutoSelect: false,
		handleSingleDiscountedVariant: false,
	};

	componentDidMount() {
		const { id, onTimeChange } = this.props;
		onTimeChange({ id, time: null });
		this.replaceRoute();
	}

	componentDidUpdate() {
		const { handleSingleDiscountedVariant } = this.state;
		if (!handleSingleDiscountedVariant) {
			this.replaceRoute();
		}
	}

	onBookingStoreDataFetch = () => {
		const {
			pricing,
			booking,
			params,
			location,
			onFetchBreakup,
		} = this.props;
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			groupSize,
			selectionMap,
		} = booking;
		const { lang: paramLang } = params;
		const people = {
			groupSize,
			selectionMap,
		};
		const isSeatMap = isSeatmap(pricing);
		if (!isSeatMap) {
			onFetchBreakup({ id, booking, pricing });
		}
		replaceRouteToBookingFlow(id, pricing, booking, {
			location,
			lang: paramLang,
			date: selectedDate,
			time: selectedTime,
			variantId: !isSeatMap ? selectedTourId : null,
			pax: getSanitizedPaxQuery(people),
		});
	};

	getSelectionInfoFromUrl = location => ({
		dateFromUrl: getDateFromUrl(location),
		timeFromUrl: getTimeFromUrl(location),
		variantFromUrl: getVariantFromUrl(location),
		paxFromUrl: getPaxFromUrl(location),
		couponCodeFromUrl: getCouponCodeFromUrl(location),
		sourcePiidFromUrl: getSourcePiidFromUrl(location),
		isDiscountedFutures: getDiscountedFuturesBoolFromUrl(location),
	});

	tryAutoSelectAndRoute = () => {
		const {
			id,
			pricing,
			location,
			params: { lang: paramLang },
			onSetAutoAppliedCoupon,
			onFetchItineraryDetails,
		} = this.props;
		const {
			sourcePiidFromUrl,
			couponCodeFromUrl,
		} = this.getSelectionInfoFromUrl(location);
		if (hasValidCouponCode(couponCodeFromUrl)) {
			onSetAutoAppliedCoupon({ id, couponCode: couponCodeFromUrl });
		}
		if (hasValidSourcePiid(sourcePiidFromUrl)) {
			onFetchItineraryDetails(
				paramLang,
				sourcePiidFromUrl,
				this.onBookingStoreDataFetch,
			);
			return true;
		}
		if (
			!PlatformUtils.isDesktop() &&
			getFlowType(pricing) === BOOKING_FLOW_TYPE.NORMAL
		) {
			return this.variantFirstSelectionRouting();
		}
		return this.timeFirstSelectionRouting();
	};

	timeFirstSelectionRouting = () => {
		const {
			pricing,
			location,
			id,
			booking,
			params,
			onDateChange,
			onTimeChange,
			onVariantChange,
			onVariantTimePresentInUrl,
			onPeopleChange,
			cookies,
			product,
		} = this.props;
		const { lang: paramLang } = params;
		const {
			dateFromUrl,
			timeFromUrl,
			variantFromUrl,
			paxFromUrl,
		} = this.getSelectionInfoFromUrl(location);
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
						replaceRouteToBookingFlow(id, pricing, booking, {
							location,
							lang: paramLang,
							date: dateFromUrl,
							time,
							variantId: variantFromUrl,
							pax: getSanitizedPaxQuery(people),
						});
						return true;
					}
					// Valid: date, time, variantId && Invalid: pax
					replaceRouteToBookingFlow(id, pricing, booking, {
						location,
						lang: paramLang,
						date: dateFromUrl,
						time,
						variantId: variantFromUrl,
					});
					return true;
				}
				// Valid: date, time && Invalid: variantId, pax
				replaceRouteToBookingFlow(id, pricing, booking, {
					location,
					lang: paramLang,
					date: dateFromUrl,
					time,
				});
				return true;
			}
			// Valid: date && Invalid: time, variantId, pax
			replaceRouteToBookingFlow(id, pricing, booking, {
				location,
				lang: paramLang,
				date: dateFromUrl,
			});
			return true;
		}
		// Invalid: date, time, variantId, pax
		return false;
	};

	variantFirstSelectionRouting = () => {
		const {
			pricing,
			product,
			location,
			id,
			booking,
			params,
			onDateChange,
			onVariantChange,
			onTimeChange,
			onVariantTimePresentInUrl,
			onPeopleChange,
			cookies,
		} = this.props;
		const { lang: paramLang } = params;
		const {
			dateFromUrl,
			timeFromUrl,
			variantFromUrl,
			paxFromUrl,
		} = this.getSelectionInfoFromUrl(location);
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
						replaceRouteToBookingFlow(id, pricing, booking, {
							location,
							lang: paramLang,
							date: dateFromUrl,
							variantId: variantFromUrl,
							time,
							pax: getSanitizedPaxQuery(people),
						});
						return true;
					}
					// Valid: date, variantId, time && Invalid: pax
					replaceRouteToBookingFlow(id, pricing, booking, {
						location,
						lang: paramLang,
						date: dateFromUrl,
						variantId: variantFromUrl,
						time,
					});
					return true;
				}
				// Valid: date, variantId && Invalid: time, pax
				replaceRouteToBookingFlow(id, pricing, booking, {
					location,
					lang: paramLang,
					date: dateFromUrl,
					variantId: variantFromUrl,
				});
				return true;
			}
			// Valid: date && Invalid: variantId, time, pax
			replaceRouteToBookingFlow(id, pricing, booking, {
				location,
				lang: paramLang,
				date: dateFromUrl,
			});
			return true;
		}
		// Invalid: date, time, variantId, pax
		return false;
	};

	replaceRoute = () => {
		const {
			pricing,
			location,
			id,
			booking,
			params: { lang },
			onSetProductTypeAsDiscountedFuture,
			onSetSingleVariantDiscountedFutures,
			onVariantClick,
			onDateChange,
			onTimeChange,
		} = this.props;
		let isSingleVariantDiscountedFutures = false;
		let discountedFuturesTours;
		const isDiscountedFutures = getDiscountedFuturesBoolFromUrl(location);
		const source = getSourceFromUrl(location);
		LocalStore.write(
			PLATFORM.QUERY,
			PlatformUtils.isApps(source) ? PLATFORM.APPS : PLATFORM.WEB,
		);
		if (pricing && isDiscountedFutures) {
			const { tourMap } = pricing;
			discountedFuturesTours = getDiscountedFuturesTours(tourMap);
			isSingleVariantDiscountedFutures =
				discountedFuturesTours && discountedFuturesTours.size === 1;
		}
		const { triedAutoSelect } = this.state;

		if (isDiscountedFutures) {
			onSetProductTypeAsDiscountedFuture();
		}
		if (pricing && isSingleVariantDiscountedFutures) {
			onSetSingleVariantDiscountedFutures();
			let inventory = null;
			const { inventoryMap } = pricing;
			const discountedFuturesKey = Gen.takeOutKeys(
				discountedFuturesTours,
			)[0];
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
			const isMobile = !PlatformUtils.isDesktop();
			const stage = isMobile
				? BOOKING_FLOW_STAGE.SELECT
				: BOOKING_FLOW_STAGE.CHECKOUT;
			const subStage = isMobile ? BOOKING_FLOW_SUBSTAGE.PAX : '';
			this.setState(
				{
					handleSingleDiscountedVariant: true,
				},
				() => {
					bookingFlowPush({
						id,
						lang,
						stage,
						subStage,
						date: startDate,
						time: startTime,
						variantId: discountedFuturesKey,
					});
				},
			);
		}
		if (pricing && !triedAutoSelect && !isSingleVariantDiscountedFutures) {
			this.setState({ triedAutoSelect: true });
			if (!this.tryAutoSelectAndRoute()) {
				replaceRouteToBookingFlow(id, pricing, booking, {
					location,
					lang,
				});
			}
		}
	};

	render = () =>
		checkIfIE(this.props.cookies) ? <NotSupportedPopUp /> : <PageLoader />;
}

const mapStateToProps = (state, ownProps) => {
	const { query: params } = ownProps.router;
	const { id } = params;
	const booking = StateUtils.getBooking(state, ownProps.router.query.id);
	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectionMap,
		groupSize,
	} = booking || new Booking();
	return {
		id,
		pricing: StateUtils.getPricing(state, id),
		product: StateUtils.getProduct(state, id),
		booking,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectionMap,
		groupSize,
		location: getLocationObjectFromRouter(
			params,
			ownProps.router.pathname,
			ownProps.router.asPath,
		),
		params,
	};
};

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
	onVariantChange({ id, variantId }) {
		dispatch(setBookingTourId({ id, tourId: Number(variantId) }));
	},
	onSetProductTypeAsDiscountedFuture() {
		dispatch(setProductTypeAsDiscountedFuture());
	},
	onSetSingleVariantDiscountedFutures() {
		dispatch(setProductTypeAsSingleVariantDiscountedFuture());
	},
	onVariantTimePresentInUrl({ id, pricing, time, variantId }) {
		dispatch(
			setBookingSlot({ id, time, pricing, tourId: Number(variantId) }),
		);
	},
	onFetchItineraryDetails(lang, piid, callback) {
		dispatch(fetchItineraryDetails(lang, piid, callback));
	},
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing }));
	},
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onSeatMapChange(id, seatMapInfo) {
		dispatch(setBookingSeatMap({ id, seatMapInfo }));
	},
	onPeopleChange({ id, pricing, people }) {
		dispatch(setBookingPeople({ id, pricing, people }));
	},
	onSetAutoAppliedCoupon({ id, couponCode }) {
		dispatch(setAutoAppliedCoupon({ id, couponCode }));
	},
	onVariantClick(id, time, pricing, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
		dispatch(
			setBookingSlot({
				id,
				time,
				pricing,
				tourId: parseInt(variantId, 10),
			}),
		);
	},
});

const BookingFlowIndexPage = withRouter(
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(BookingIndexScreen),
	),
);

export default BookingFlowIndexPage;
