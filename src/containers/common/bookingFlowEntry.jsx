/*
	Booking flow entry chunk.
	Add things which we need throughout the booking flow here.
	This will not unmount while we are at the route /book/:id
*/
import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import Router, { withRouter } from 'next/router';
import {
	getAnalyticsFlowType,
	getCurrentBookingStage,
	hasValidPax,
} from 'Utils/bookingFlowUtils';
/* Util functions */
import ProductUtils from 'Utils/productUtils';
import PaymentUtils from 'Utils/paymentUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import PlatformUtils from 'Utils/platformUtils';
import {
	sendVariableToDataLayer,
	setBookingFlowVariablesInDataLayer,
	trackEvent,
} from 'Utils/analytics';
import DateUtils from 'Utils/dateUtils';
/* Thunks */
/* Actions */
/* Constants */
import {
	CUSTOM_DIMENSIONS_KEYS,
	FLEXIBLE_START_TIME,
	PAYMENT_GATEWAY_TYPE,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';
import CustomHeader from 'Components/mobile/customHeader';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';

class BookingFlowEntry extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		children: PropTypes.node.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		currencyCode: PropTypes.string.isRequired,
		citiesMap: PropTypes.object,
		location: PropTypes.object,
		params: PropTypes.object,
		userGeoLocation: PropTypes.object,
		paymentGatewayType: PropTypes.string,
		paymentGatewayKey: PropTypes.string,
		onBookingFlowMount: PropTypes.func.isRequired,
		onTimeListClose: PropTypes.func.isRequired,
		onCheckApplePayAvailability: PropTypes.func.isRequired,
		fetchPaymentGateway: PropTypes.func.isRequired,
	};

	componentDidMount() {
		const {
			onBookingFlowMount,
			paymentGatewayType,
			paymentGatewayKey,
			params: { id },
		} = this.props;
		onBookingFlowMount(id);
		this.updateDocumentTitle();
		if (paymentGatewayType) {
			PaymentUtils.loadPaymentGateway(
				paymentGatewayType,
				paymentGatewayKey,
				this.onPaymentGatewayLoaded,
			);
		}
	}

	componentDidUpdate(prevProps) {
		const {
			product,
			pricing,
			currencyCode,
			paymentGatewayType,
			paymentGatewayKey,
			userGeoLocation,
		} = this.props;
		if (prevProps.userGeoLocation !== userGeoLocation) {
			const { userCountryCode } = userGeoLocation;
			if (userCountryCode) {
				sendVariableToDataLayer({
					name: CUSTOM_DIMENSIONS_KEYS.TRAFFIC_ORIGIN_COUNTRY,
					value: userCountryCode,
				});
			}
		}
		if (product && prevProps.product !== product && !paymentGatewayType) {
			this.postProductFetch();
		}
		this.sendAnalyticsEvents(prevProps.booking);
		if (!prevProps.paymentGatewayType && paymentGatewayType) {
			PaymentUtils.loadPaymentGateway(
				paymentGatewayType,
				paymentGatewayKey,
				this.onPaymentGatewayLoaded,
			);
		}
	}

	componentWillUnmount() {
		const { paymentGatewayType } = this.props;
		if (paymentGatewayType) {
			PaymentUtils.removeLoadListener(
				paymentGatewayType,
				this.onPaymentGatewayLoaded,
			);
		}
	}

	onPaymentGatewayLoaded = () => {
		const { paymentGatewayType, onCheckApplePayAvailability } = this.props;
		if (paymentGatewayType === PAYMENT_GATEWAY_TYPE.STRIPE) {
			onCheckApplePayAvailability();
		}
	};

	getMobileBookingFlowHeader = () => {
		const { product, pricing, booking, host, location } = this.props;
		const { name: headerTitle } = product;
		const stage = getCurrentBookingStage(location);
		if (!pricing || !stage || POST_CHECKOUT_STAGES.includes(stage))
			return null;
		return (
			<CustomHeader
				onSVGClick={() => Router.back()}
				className='booking-flow-header'
				svgSymbolId='rightArrow'
			>
				<BookingFlowHeader
					title={headerTitle}
					stage={stage}
					pricing={pricing}
					booking={booking}
					host={host}
				/>
			</CustomHeader>
		);
	};

	postProductFetch = () => {
		const {
			product,
			pricing,
			fetchPaymentGateway,
			currencyCode,
		} = this.props;
		fetchPaymentGateway(ProductUtils.getTourCountryCode(product));
		setBookingFlowVariablesInDataLayer(product, pricing, currencyCode);
	};

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title =
			ProductUtils.getProductPageTitle(product) || document.title;
	};

	sendAnalyticsEvents = prevBooking => {
		const {
			citiesMap,
			product,
			pricing,
			booking: {
				id,
				selectedDate: date,
				selectedTime: time,
				selectedTourId: tourId,
				selectionMap,
				groupSize,
			},
		} = this.props;
		if (!pricing) return;
		const {
			selectedDate: prevDate,
			selectedTime: prevTime,
			selectedTourId: prevTourId,
			selectionMap: prevSelectionMap,
			groupSize: prevGroupSize,
		} = prevBooking;
		const flowType = getAnalyticsFlowType(pricing);
		if (date && date !== prevDate) {
			const timeZone = citiesMap.getIn([
				ProductUtils.getTourCityCode(product),
				'timeZone',
			]);
			trackEvent({
				eventName: 'Experience Date Selected',
				'Tour Group ID': Number(id),
				'Flow Type': flowType,
				'Experience Date': date,
				'Lead Time Days': DateUtils.computeDaysTillExperience(
					date,
					timeZone,
				),
			});
		}
		if (time && time !== FLEXIBLE_START_TIME && time !== prevTime) {
			trackEvent({
				eventName: 'Experience Time Selected',
				'Tour Group ID': Number(id),
				'Flow Type': flowType,
				'Experience Time': time,
			});
		}
		if (tourId && tourId !== prevTourId) {
			trackEvent({
				eventName: 'Experience Variant Selected',
				'Tour Group ID': Number(id),
				'Flow Type': flowType,
				'Experience Variant ID': Number(tourId),
			});
		}
		if (
			hasValidPax({ selectionMap, groupSize }) &&
			(selectionMap !== prevSelectionMap || groupSize !== prevGroupSize)
		) {
			trackEvent({
				eventName: 'Experience Pax Updated',
				'Tour Group ID': Number(id),
				'Flow Type': flowType,
				'Is Group': !!groupSize,
			});
		}
	};

	render() {
		const { children } = this.props;
		return PlatformUtils.isDesktop() ? (
			<div>{children}</div>
		) : (
			<div className='booking-flow-entry-wrapper'>
				{this.getMobileBookingFlowHeader()}
				{children}
			</div>
		);
	}
}

const BookingFlowEntryPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(BookingFlowEntry),
);

export default BookingFlowEntryPage;
