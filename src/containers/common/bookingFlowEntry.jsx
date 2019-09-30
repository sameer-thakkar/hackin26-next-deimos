/*
	Booking flow entry chunk.
	Add things which we need throughout the booking flow here.
	This will not unmount while we are at the route /book/:id
*/

/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory } from 'react-router';
/* Util functions */
import StateUtils from 'Utils/stateUtils';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import ProductUtils from 'Utils/productUtils';
import PaymentUtils from 'Utils/paymentUtils';
import ImageUtils from 'Utils/imageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import PlatformUtils from 'Utils/platformUtils';
import Analytics from 'Utils/analytics';
/* HOC */
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
/* Thunks */
import { fetchProduct } from 'Thunks/product';
import { fetchPricing } from 'Thunks/pricing';
import { fetchCities } from 'Thunks/city';
/* Actions */
import { changePage } from 'Actions/page';
import { resetBookingStore } from 'Actions/booking';
import { changeCity } from 'Actions/city';
/* Constants */
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_STAGES_WITH_HEADER,
	CUSTOM_DIMENSIONS_KEYS,
	FLAGS_IMAGE,
	PAGE_TYPES,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';
/* Components */
import CustomHeader from 'Components/mobile/customHeader';
import NewBookingFlowHeader from 'Components/mobile/newBookingFlowHeader';
import BookingFlowHeaderV2 from 'Components/desktop/bookingFlowHeaderV2';
import WebEngage from 'Components/common/webEngage';

class BookingFlowEntry extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		children: PropTypes.node.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		currencyCode: PropTypes.string.isRequired,
		citiesMap: PropTypes.object,
		location: PropTypes.object,
		params: PropTypes.object,
		user: PropTypes.object,
		userGeoLocation: PropTypes.object,
		paymentGateway: PropTypes.string,
		onBookingFlowMount: PropTypes.func.isRequired,
		onTimeListClose: PropTypes.func.isRequired,
		onCheckApplePayAvailability: PropTypes.func.isRequired,
	};

	componentDidMount() {
		const {
			product,
			onBookingFlowMount,
			paymentGateway,
			user,
			currencyCode,
		} = this.props;
		onBookingFlowMount(product);
		this.updateDocumentTitle();
		if (paymentGateway) {
			PaymentUtils.loadPaymentGateway(
				paymentGateway,
				this.onPaymentGatewayLoaded,
			);
		}
		Analytics.setBookingFlowVariablesInDataLayer(product, currencyCode);
		if (!user) {
			WebEngage.trackUserLogout();
		}
		// Note: This is to prefetch the flags png we use in checkout page
		const flagImg = new Image();
		flagImg.src = ImageUtils.getImgixCompressedImageUrl(FLAGS_IMAGE);
	}

	componentDidUpdate(prevProps) {
		const { paymentGateway, userGeoLocation } = this.props;
		if (prevProps.userGeoLocation !== userGeoLocation) {
			const { userCountryCode } = userGeoLocation;
			if (userCountryCode) {
				Analytics.sendVariableToDataLayer({
					name: CUSTOM_DIMENSIONS_KEYS.TRAFFIC_ORIGIN_COUNTRY,
					value: userCountryCode,
				});
			}
		}
		if (!prevProps.paymentGateway && paymentGateway) {
			PaymentUtils.loadPaymentGateway(
				paymentGateway,
				this.onPaymentGatewayLoaded,
			);
		}
	}

	componentWillUnmount() {
		const { paymentGateway } = this.props;
		if (paymentGateway) {
			PaymentUtils.removeLoadListener(
				paymentGateway,
				this.onPaymentGatewayLoaded,
			);
		}
	}

	onMobileHeaderBackClick = () => {
		const { id, location, pricing, onTimeListClose } = this.props;
		const { inventoryStructure } = pricing;
		const curStage = BookingFlowUtils.getCurrentBookingStage(location);
		switch (curStage) {
			case BOOKING_FLOW_STAGE.CHECKOUT:
			case BOOKING_FLOW_STAGE.CHECKOUT_OLD: {
				if (
					!BookingFlowUtils.isSingleVariantProduct(inventoryStructure)
				) {
					setTimeout(() => onTimeListClose(id), 0);
				}
				break;
			}
			default:
				break;
		}
		browserHistory.goBack();
	};

	onPaymentGatewayLoaded = () => {
		const { paymentGateway, onCheckApplePayAvailability } = this.props;
		onCheckApplePayAvailability(paymentGateway);
	};

	getMobileBookingFlowHeader = stage => {
		const { product, pricing, booking, host } = this.props;
		const headerTitle = product.get('name');
		// Don't show the header on the microauth page and on the confirmation page.
		if (!stage || !pricing) return null;
		if (POST_CHECKOUT_STAGES.includes(stage)) return null;
		return (
			<CustomHeader
				onSVGClick={this.onMobileHeaderBackClick}
				className='booking-flow-header'
				svgSymbolId='rightArrow'
			>
				<NewBookingFlowHeader
					title={headerTitle}
					stage={stage}
					pricing={pricing}
					booking={booking}
					host={host}
				/>
			</CustomHeader>
		);
	};

	shouldShowDesktopHeader = stage =>
		BOOKING_FLOW_STAGES_WITH_HEADER.includes(stage);

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title =
			ProductUtils.getProductPageTitle(product) || document.title;
	};

	render() {
		const { location, children } = this.props;
		const stage = BookingFlowUtils.getCurrentBookingStage(location);
		const showDesktopHeader = this.shouldShowDesktopHeader(stage);
		return PlatformUtils.isDesktop() ? (
			<div
				className={`desktop-booking-flow-entry-wrapper ${
					showDesktopHeader ? 'pad-top' : ''
				}`}
			>
				<BookingFlowHeaderV2 showHeader={showDesktopHeader} />
				{children}
			</div>
		) : (
			<div className='booking-flow-entry-wrapper'>
				{this.getMobileBookingFlowHeader(stage)}
				{children}
			</div>
		);
	}
}

const fetchData = ({ store, params, cookies, req }) =>
	Promise.all([
		store.dispatch(resetBookingStore({ id: params.id })),
		store.dispatch(changePage(PAGE_TYPES.BOOKING)),
		store.dispatch(fetchProduct({ id: params.id, lang: params.lang })),
		store.dispatch(
			fetchPricing({ productId: params.id, lang: params.lang, req }),
		),
		store.dispatch(fetchCities()),
	]).then(() => {
		store.dispatch(
			changeCity({
				cityCode: StateUtils.getProduct(
					store.getState(),
					params.id,
				).getIn(['city', 'code']),
				cookies,
			}),
		);
	});

const prePush = pageInfo => BookingFlowUtils.checkForRedirect(pageInfo);

// TODO: Check for 404 first and then try fetching data
const preRender = pageInfo => fetchData(pageInfo);

const isNoIndex = () => true;

const connectWithStore = connect(
	mapStateToProps,
	mapDispatchToProps,
);

const serverFunctions = {
	getTitle: BookingFlowUtils.getTitle,
	getMetaDescription: BookingFlowUtils.getMetaDescription,
	getCanonicalUrl: BookingFlowUtils.getCanonicalUrl,
	prePush,
	preRender,
	isNoIndex,
};

const desktopServerPage = asDesktopServerPage(serverFunctions);

const mobileServerPage = asMobileServerPage(serverFunctions);

const makeBookingFlowPage = comp =>
	PlatformUtils.isDesktop()
		? desktopServerPage(connectWithStore(comp))
		: mobileServerPage(connectWithStore(comp));

const BookingFlowEntryPage = makeBookingFlowPage(BookingFlowEntry);

export default BookingFlowEntryPage;
