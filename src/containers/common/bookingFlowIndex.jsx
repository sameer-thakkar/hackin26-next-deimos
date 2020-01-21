import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import PageLoader from 'Components/core/common/pageLoader';
import NotSupportedPopUp from 'Components/common/notSupportedBrowser';
import { fetchPricing } from 'Thunks/pricing';
import {
	setBookingDate,
	setBookingPeople,
	setBookingSeatMap,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setAutoAppliedCoupon,
} from 'Actions/booking';
import { changeCurrency } from 'Actions/currency';
import { changeLanguage } from 'Actions/language';
import {
	getFirstAvailableTimeAcrossVariants,
	getFirstAvailableTimeInVariant,
	getFlowType,
	getValidPax,
	hasValidCurrencyCode,
	hasValidDate,
	hasValidCouponCode,
	hasValidLanguageCode,
	hasValidPax,
	hasValidSourcePiid,
	hasValidTime,
	hasValidTimeUnderVariant,
	hasValidVariant,
	hasValidVariantUnderTime,
	isSeatmap,
	replaceRouteToBookingFlow,
} from 'Utils/bookingFlowUtils';
import UrlUtils from 'Utils/urlUtils';
import { checkIfIE } from 'Utils/browserDetectionUtils';
import StateUtils from 'Utils/stateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { fetchItineraryDetails } from 'Thunks/itinerary';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { notify } from 'Utils/notify';

class BookingIndexScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		preMountDispatch: PropTypes.func.isRequired,
		currencyCode: PropTypes.string,
		onCurrencySelected: PropTypes.func.isRequired,
		onLanguageChange: PropTypes.func.isRequired,
		onDateChange: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		onVariantChange: PropTypes.func.isRequired,
		onVariantTimePresentInUrl: PropTypes.func.isRequired,
		onPeopleChange: PropTypes.func.isRequired,
		onFetchBreakup: PropTypes.func.isRequired,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
		onSetAutoAppliedCoupon: PropTypes.func.isRequired,
		onFetchItineraryDetails: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	constructor(props) {
		super(props);
		const { id, onTimeChange, preMountDispatch } = this.props;
		preMountDispatch(id);
		onTimeChange({ id, time: null });
	}

	state = {
		triedAutoSelect: false,
	};

	componentDidMount() {
		this.replaceRoute();
	}

	componentDidUpdate() {
		this.replaceRoute();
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
		const errorMessageFromURL = UrlUtils.getErrorMessageFromUrl(location);
		if (errorMessageFromURL) {
			notify.show(errorMessageFromURL, 'error', 8000);
		}
		replaceRouteToBookingFlow(id, pricing, booking, {
			location,
			lang: paramLang,
			date: selectedDate,
			time: selectedTime,
			variantId: !isSeatMap ? selectedTourId : null,
			pax: UrlUtils.getSanitizedPaxQuery(people),
		});
	};

	getSelectionInfoFromUrl = location => ({
		currencyFromUrl: UrlUtils.getCurrencyFromUrl(location),
		languageFromUrl: UrlUtils.getLanguageFromUrl(location),
		dateFromUrl: UrlUtils.getDateFromUrl(location),
		timeFromUrl: UrlUtils.getTimeFromUrl(location),
		variantFromUrl: UrlUtils.getVariantFromUrl(location),
		paxFromUrl: UrlUtils.getPaxFromUrl(location),
		couponCodeFromUrl: UrlUtils.getCouponCodeFromUrl(location),
		sourcePiidFromUrl: UrlUtils.getSourcePiidFromUrl(location),
	});

	tryAutoSelectAndRoute = () => {
		const {
			id,
			pricing,
			location,
			params: { lang: paramLang },
			currencyCode: currentCurrencyCode,
			onCurrencySelected,
			onLanguageChange,
			cookies,
			onSetAutoAppliedCoupon,
			onFetchItineraryDetails,
		} = this.props;
		const {
			currencyFromUrl,
			languageFromUrl,
			sourcePiidFromUrl,
			couponCodeFromUrl,
		} = this.getSelectionInfoFromUrl(location);

		if (hasValidCouponCode(couponCodeFromUrl)) {
			onSetAutoAppliedCoupon({ id, couponCode: couponCodeFromUrl });
		}
		if (hasValidCurrencyCode(currencyFromUrl, currentCurrencyCode)) {
			onCurrencySelected({ currencyCode: currencyFromUrl, cookies });
			return true;
		}
		if (hasValidLanguageCode(languageFromUrl, paramLang)) {
			onLanguageChange({ code: languageFromUrl, cookies });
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
							pax: UrlUtils.getSanitizedPaxQuery(people),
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
							pax: UrlUtils.getSanitizedPaxQuery(people),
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
		const { pricing, location, id, booking, params } = this.props;
		const { triedAutoSelect } = this.state;
		if (pricing && !triedAutoSelect) {
			this.setState({ triedAutoSelect: true });
			if (!this.tryAutoSelectAndRoute()) {
				replaceRouteToBookingFlow(id, pricing, booking, {
					location,
					lang: params.lang,
				});
			}
		}
	};

	render = () =>
		checkIfIE(this.props.cookies) ? <NotSupportedPopUp /> : <PageLoader />;
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.params.id,
	pricing: StateUtils.getPricing(state, ownProps.params.id),
	booking: StateUtils.getBooking(state, ownProps.params.id),
	location: ownProps.location,
	params: ownProps.params,
	currencyCode: StateUtils.getCurrentCurrency(state),
});

const mapDispatchToProps = (dispatch, ownProps) => ({
	preMountDispatch(id) {
		dispatch(fetchPricing({ productId: id, lang: ownProps.params.lang }));
	},
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
	onVariantChange({ id, variantId }) {
		dispatch(setBookingTourId({ id, tourId: Number(variantId) }));
	},
	onVariantTimePresentInUrl({ id, pricing, time, variantId }) {
		dispatch(
			setBookingSlot({ id, time, pricing, tourId: Number(variantId) }),
		);
	},
	onCurrencySelected: ({ currencyCode, cookies }) => {
		dispatch(changeCurrency({ currencyCode, cookies }));
		window.location.reload();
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
	onLanguageChange({ code, cookies }) {
		dispatch(changeLanguage({ code, cookies }));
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
});

const BookingFlowIndexPage = withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(BookingIndexScreen),
	),
);
export default BookingFlowIndexPage;
