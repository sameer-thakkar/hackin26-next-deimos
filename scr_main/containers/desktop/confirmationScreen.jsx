import React from 'react';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { withRouter } from 'react-router';
import styled from 'styled-components';
import Heading from 'Components/common/heading';
import ProductCardList from 'Components/common/productCardList';
import VoucherConfirmation from 'Components/common/voucherConfirmation';
import FreeTourSection from 'Components/desktop/freeTourSection';
import { getPricePayableUsd } from 'Utils/breakupUtils';
import BookingUtils from 'Utils/bookingUtils';
import StringUtils from 'Utils/stringUtils';
import LiveChatSalesTracker from 'Components/common/liveChatSalesTracker';
import OrderStatusSection from 'Components/desktop/orderStatusSection';
import WishlistModal from 'Components/desktop/wishlistModal';
import EmbedSvg from 'Components/core/common/embedSVG';
import ConfirmationPageCTA from 'Components/desktop/confirmationPageCTA';
import JetPrivilege from 'Components/desktop/jetPrivilege';
import ReadMoreBox from 'Components/core/common/readMoreBox';
import HtmlSection from 'Components/common/htmlSection';
import { strings } from 'Constants/strings';
import Conditional from 'Components/core/common/conditional';
import PageLoader from 'Components/core/common/pageLoader';
import {
	isCityExcludedFromViewingTickets,
	isFirstVisitToSecureLink,
} from 'Utils/bookingFlowUtils';
import Logo from '../common/logo';
import CashbackSection from 'Components/common/cashbackSection';
import CategoryUtils from 'Utils/categoryUtils';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import noSSR from 'Components/core/common/noSSR';
import { List } from 'immutable';
import PropTypes from 'prop-types';
import {
	BOOKING_FLOW_STAGE,
	ORDER_STATUS_API_POLLING_INTERVAL,
	ORDER_STATUS_TYPES,
} from 'Constants/constants';
import ProductUtils from 'Utils/productUtils';
import {
	getProductImage,
	getStatusText,
	handleBookingStage,
	mapDispatchToProps,
	mapStateToProps,
	sendPageViewEvent,
	shouldDisableTranslate,
} from 'Utils/confirmationScreen';
import Analytics from 'Utils/analytics';
import { notify } from 'Utils/notify';

const VoucherAndFreeTourWrapper = styled.div`
	position: relative;
	top: -120px;
	margin: 1.8em 0 2.8em 4em;
`;

class ConfirmationPage extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		user: PropTypes.object,
		host: PropTypes.string.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		currentCity: PropTypes.object,
		currentCityCode: PropTypes.string,
		isFetchingOrderStatusConfirmation: PropTypes.bool,
		orderStatusConfirmation: PropTypes.object,
		fetchOrderStatusConfirmation: PropTypes.func.isRequired,
		tickets: PropTypes.object,
		fetchTickets: PropTypes.func,
		fetchProductList: PropTypes.func.isRequired,
		setBookingStage: PropTypes.func.isRequired,
		fetchItineraryDetails: PropTypes.func.isRequired,
		trendingProductIds: PropTypes.instanceOf(List).isRequired,
		citiesMap: PropTypes.object,
		city: PropTypes.object,
	};

	state = {
		storeHasData: false,
		fetchedOrderStatus: false,
	};

	componentDidMount() {
		const {
			booking,
			params: { lang, piid },
			fetchItineraryDetails,
		} = this.props;
		if (booking) {
			this.onPageLoad();
			this.setState({ storeHasData: true });
			notify.show('Booking Successful', 'success', 3000);
		} else {
			fetchItineraryDetails(lang, piid, this.onBookingStoreHydration);
		}
	}

	componentDidUpdate() {
		const {
			booking,
			product,
			pricing,
			orderStatusConfirmation,
			tickets,
			fetchTickets,
			currentCityCode,
		} = this.props;
		const { fetchedOrderStatus } = this.state;
		const {
			bookingResponse: {
				secureId,
				id: bookingId,
				status: bookingStatus,
				pricePayableUsd,
				pricePayable,
			},
			stage,
		} = booking;
		const { storeHasData } = this.state;
		const orderStatus = getStatusText(
			orderStatusConfirmation,
			bookingStatus,
		);
		if (
			getStatusText(orderStatusConfirmation, bookingStatus) ===
				ORDER_STATUS_TYPES.COMPLETED &&
			!tickets &&
			!isCityExcludedFromViewingTickets(currentCityCode)
		) {
			fetchTickets({ secureId, bookingId });
		}
		if (
			orderStatus !== ORDER_STATUS_TYPES.UNCAPTURED &&
			!fetchedOrderStatus &&
			storeHasData
		) {
			this.setState(
				{
					fetchedOrderStatus: true,
				},
				() => {
					Analytics.trackConversion({
						product,
						pricePayableUsd,
						bookingId,
						booking,
						pricing,
						pricePayable,
					});
					Analytics.sendOrderPurchaseAnalyticsEvent({
						booking,
						pricing,
						product,
					});
				},
			);
		}
		if (!storeHasData && stage === BOOKING_FLOW_STAGE.CONFIRMATION) {
			this.onPageLoad();
			this.setState({ storeHasData: true });
		}
	}

	componentWillUnmount() {
		window.clearInterval(this.apiCallTimer);
	}

	onBookingStoreHydration = () => {
		const {
			product,
			booking,
			pricing,
			params,
			location,
			setBookingStage,
		} = this.props;
		const { bookingResponse } = booking;
		const { pricePayableClientCurrencyCode } = bookingResponse;
		Analytics.setBookingFlowVariablesInDataLayer(
			product,
			pricePayableClientCurrencyCode,
		);
		handleBookingStage(booking, pricing, params, location, setBookingStage);
	};

	onPageLoad = () => {
		const { product, booking, fetchProductList } = this.props;
		const {
			bookingResponse: { id: orderId },
		} = booking;
		fetchProductList({
			cityCode: ProductUtils.getTourCityCode(product),
			params: 'sort-type=TRENDING',
		});
		this.startApiCallTimer(orderId);
		sendPageViewEvent({ product });
	};

	getProductList = () => (
		<ProductCardList
			productIds={this.props.trendingProductIds}
			showCityName={false}
			listNameInAnalytics='Suggested Products'
		/>
	);

	startApiCallTimer = orderId => {
		this.apiCallTimer = setInterval(() => {
			this.props.fetchOrderStatusConfirmation(orderId);
		}, ORDER_STATUS_API_POLLING_INTERVAL);
	};

	showViewBooking = !!this.props.user;

	productDesktopPageSvg = require('static/svg/product');

	render() {
		const { storeHasData } = this.state;
		if (!storeHasData) {
			return <PageLoader />;
		}
		const {
			params,
			booking,
			currentCity,
			orderStatusConfirmation,
			tickets,
			product,
			pricing,
			isFetchingOrderStatusConfirmation,
			user,
			cookies,
			host,
			currentCityCode,
		} = this.props;
		const {
			faq,
			cancellation,
			ticketDeliveryInfo,
			inclusions,
			exclusions,
			additionalInfo,
			confirmedTicketInfo,
		} = product;
		const ticketInfo = confirmedTicketInfo || ticketDeliveryInfo;
		const { id, userFields, bookingResponse } = booking;
		const name = BookingUtils.getNameFromUserFields({ userFields });
		const userName = StringUtils.getFirstName(name);
		const email = BookingUtils.getUserEmailFromUserFields({ userFields });
		const { phoneNumber } = currentCity;
		const imageNumber = 1;
		const {
			id: orderId,
			freeTourInfo,
			status: bookingStatus,
		} = bookingResponse;
		const disableTranslate = shouldDisableTranslate({ product, params });
		const pricePayableUsd = getPricePayableUsd(booking);
		const isBroadwayProduct = CategoryUtils.isBroadwayBTTFProduct(id);
		return (
			<div className='product-booking-wrapper'>
				<div className='booking-page-header'>
					<img
						className='product-image-top-banner'
						role='presentation'
						src={getProductImage({ product })}
						alt='banner'
					/>
					<div className='booking-slot'>
						<div className='booking-slot-left'>
							<Logo clickUrl='/' />
						</div>
					</div>
				</div>
				<div className='product-page-wrapper product-page-confirm-wrapper'>
					<div className='product-page-right'>
						<VoucherAndFreeTourWrapper>
							<VoucherConfirmation
								booking={booking}
								product={product}
								pricing={pricing}
								imageNumber={imageNumber}
								showViewBooking={this.showViewBooking}
							/>
							{freeTourInfo && freeTourInfo.get('id') ? (
								<FreeTourSection
									freeTourInfo={freeTourInfo}
									currentCity={currentCity}
									orderId={orderId}
								/>
							) : null}
						</VoucherAndFreeTourWrapper>
					</div>
					<div className='product-confirm-left'>
						<div className='payment-confirm'>
							<Heading className='confirm-page-heading'>
								<h2>
									{strings.formatString(
										strings.DPCP_ALL_SET,
										userName,
									)}
								</h2>
							</Heading>
							<Conditional if={!isBroadwayProduct}>
								<div className='desktop-order-status-wrapper in-confirmation-page'>
									<OrderStatusSection
										isFetching={
											isFetchingOrderStatusConfirmation
										}
										orderStatusText={getStatusText(
											orderStatusConfirmation,
											bookingStatus,
										)}
										email={email}
										tickets={tickets}
									/>
								</div>
							</Conditional>
						</div>
						<Heading className='confirm-ticket-heading'>
							<h2>{strings.DPCP_HOW_IT_WORKS}</h2>
						</Heading>
						<Conditional if={ticketInfo}>
							<div className='ticket-details-section'>
								<div className='pinned-section-content'>
									<span>
										<HtmlSection
											htmlContent={ticketInfo}
											disableTranslate={disableTranslate}
										/>
									</span>
								</div>
							</div>
						</Conditional>
						<Conditional if={!isBroadwayProduct && faq}>
							<ReadMoreBox height={350}>
								<HtmlSection
									htmlContent={faq}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>
						<Conditional if={inclusions || exclusions}>
							<div className='incl-excl-wrapper'>
								<Conditional if={inclusions}>
									<ReadMoreBox height={1000}>
										<div className='incl-wrapper'>
											<HtmlSection
												heading={
													strings.PP_HEADING_INCLUSIONS
												}
												htmlContent={inclusions}
												disableTranslate={
													disableTranslate
												}
											/>
										</div>
									</ReadMoreBox>
								</Conditional>
								<Conditional if={exclusions}>
									<ReadMoreBox height={1000}>
										<div className='excl-wrapper'>
											<HtmlSection
												heading={
													strings.PP_HEADING_EXCLUSIONS
												}
												htmlContent={exclusions}
												disableTranslate={
													disableTranslate
												}
											/>
										</div>
									</ReadMoreBox>
								</Conditional>
							</div>
						</Conditional>
						<Conditional if={!isBroadwayProduct && additionalInfo}>
							<ReadMoreBox height={200}>
								<HtmlSection
									heading={strings.PP_HEADING_ADD_INFO}
									htmlContent={additionalInfo}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>
						<Conditional if={!isBroadwayProduct && cancellation}>
							<ReadMoreBox height={1000}>
								<HtmlSection
									htmlContent={cancellation}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>
						<ConfirmationPageCTA phoneNumber={phoneNumber} />
						<CashbackSection
							booking={booking}
							currentCityCode={currentCityCode}
							user={user}
							cookies={cookies}
							host={host}
						/>
						<JetPrivilege orderId={orderId} email={email} />
					</div>
					<div className='feed-container'>
						<div className='heading-container'>
							<EmbedSvg
								path={this.productDesktopPageSvg}
								symbolID='handpicked-tag'
							/>
							<Heading
								heading={strings.DPCP_HANDPICK_ACTIVIY.title}
								headingDesc={
									strings.DPCP_HANDPICK_ACTIVIY.description
								}
								className='confirm-page-heading'
							/>
						</div>
						{this.getProductList()}
					</div>
					<WishlistModal />
				</div>
				{isFirstVisitToSecureLink(booking) ? (
					<LiveChatSalesTracker
						amount={pricePayableUsd}
						id={orderId}
					/>
				) : null}
			</div>
		);
	}
}

const ConfirmationScreen = withCookies(
	withRouter(
		noSSR(
			connect(
				mapStateToProps,
				mapDispatchToProps,
			)(ConfirmationPage),
		),
	),
);

const DeferredPageComp = loaderUntilDeferred(ConfirmationScreen, PageLoader);

export default DeferredPageComp;
