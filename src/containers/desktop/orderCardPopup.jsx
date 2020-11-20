import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { Gmaps, Marker } from 'react-gmaps';
import { fetchOrderDetails } from 'Thunks/order';
import { getIsFetchingOrderDetails, getOrderDetails } from 'Utils/stateUtils';
import { format } from 'Utils/dateUtils';
import { openChatWithCustomMessage } from 'Utils/chatUtils';
import { GMAPS_PARAM, ORDER_STATUS_TYPES } from 'Constants/constants';
import EmbedSVG from 'Components/common/embedSVG';
import LineLoader from 'Components/common/lineLoader';
import OrderStatusSection from 'Components/desktop/orderStatusSection';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';
import BookingPageSvg from 'Static/svg/desktop/booking-page.svg';

class OrderCardPopup extends React.Component {
	componentName = 'orderCardPopup';

	componentDidMount() {
		const { onMountDispatch, orderId } = this.props;
		onMountDispatch(orderId);
	}

	getSymbolFromBookingPageSvg = svgId => (
		<EmbedSVG path={BookingPageSvg} symbolID={svgId} />
	);

	getAddressText = startPoint => {
		const addressLine1 = startPoint.get('addressLine1');
		const addressLine2 = startPoint.get('addressLine2');
		const cityName = startPoint.get('cityName');
		const postalCode = startPoint.get('postalCode');
		const state = startPoint.get('state');
		const countryCode = startPoint.get('countryCode');
		return (
			<div>
				<div className='address-line-one'>{addressLine1}</div>
				<div>{addressLine2}</div>
				<div>
					{cityName ? `${cityName}, ` : null}
					{state ? `${state}, ` : null}
					{countryCode ? `${countryCode}, ` : null}
					{postalCode ? `${postalCode}` : null}
				</div>
			</div>
		);
	};

	getOrderDetailsSection = () => {
		const {
			orderDetails,
			isDiscountedFutures,
			isDigitalExperience,
		} = this.props;
		const loaded = this.checkIfLoaded();
		let card;
		let cardImageId;
		let funding;
		let last4;
		let method;
		if (loaded) {
			card = orderDetails.get('card');
			if (card) {
				funding = card.get('funding').toLowerCase();
				funding = funding[0].toUpperCase().concat(funding.slice(1));
				last4 = card.get('last4').split('').join(' ');
				last4 = last4 ? last4.replace(/^.{4}/g, '* * ') : null;
				cardImageId = `card-${card
					.get('brand')
					.replace(/\s/g, '')
					.toLowerCase()}`;
				method = card.get('method');
			}
		}
		return (
			<div className='order-details-section'>
				<div className='one-item'>
					<div className='item-heading'>
						<LSpan>{strings.CNFCM_RESERVATION}</LSpan>
					</div>
					<div className='item-info'>
						{loaded ? (
							<span>{`#${orderDetails.get('id')}`}</span>
						) : (
							<LineLoader
								style={{ width: '30%', height: '1.4em' }}
							/>
						)}
					</div>
				</div>
				<Conditional if={!isDiscountedFutures}>
					<div className='one-item'>
						<div className='item-heading'>
							{strings.ORDER_DETAILS_HEADERS.DATE}
						</div>
						<div className='item-info'>
							{loaded ? (
								<span>
									{format(
										new Date(orderDetails.get('time')),
										'yyyy-mm-dd',
									)}
								</span>
							) : (
								<LineLoader
									style={{ width: '30%', height: '1.4em' }}
								/>
							)}
						</div>
					</div>
				</Conditional>
				<div className='one-item'>
					<div className='item-heading'>
						{loaded &&
						orderDetails.get('orderStatus') ===
							ORDER_STATUS_TYPES.COMPLETED
							? strings.ORDER_DETAILS_HEADERS.SENT
							: strings.ORDER_DETAILS_HEADERS.WILL_BE_SENT}
					</div>
					<div className='item-info'>
						{loaded ? (
							<span>{orderDetails.get('emailId')}</span>
						) : (
							<LineLoader
								style={{ width: '70%', height: '1.4em' }}
							/>
						)}
					</div>
				</div>
				<div className='one-item'>
					<div className='item-heading'>
						{strings.ORDER_DETAILS_HEADERS.CONTACT}
					</div>
					<div className='item-info'>
						{loaded ? (
							<span>{orderDetails.get('phoneNumber')}</span>
						) : (
							<LineLoader
								style={{ width: '45%', height: '1.4em' }}
							/>
						)}
					</div>
				</div>
				{card ? (
					<div className='one-item'>
						<div className='item-heading'>
							{strings.ORDER_DETAILS_HEADERS.PAYMENT}
						</div>
						<div className='item-info'>
							{loaded ? (
								<div className='card-icon-text'>
									{!method ? (
										<div>
											<div className='card-text'>
												{`${funding} Card `}
												{last4 ? `( ${last4} )` : null}
											</div>
											<div className='card-icon'>
												<svg xmlns='http://www.w3.org/2000/svg'>
													<use
														xlinkHref={`/static/svg/cards.svg#${cardImageId}`}
													/>
												</svg>
											</div>
										</div>
									) : (
										<span>Paid with {method}</span>
									)}
								</div>
							) : (
								<LineLoader
									style={{ width: '60%', height: '1.4em' }}
								/>
							)}
						</div>
					</div>
				) : null}
				<div className='one-item'>
					<div className='item-heading'>
						{strings.ORDER_DETAILS_HEADERS.LOCATION}
					</div>
					<div className='item-info'>
						{loaded ? (
							<span>
								{isDigitalExperience
									? orderDetails.getIn(
											['startPoint', 'addressLine1'],
											'',
									  )
									: this.getAddressText(
											orderDetails.get('startPoint'),
									  )}
							</span>
						) : (
							<LineLoader
								style={{ width: '70%', height: '1.4em' }}
							/>
						)}
					</div>
				</div>
			</div>
		);
	};

	getMapsSection() {
		const { orderDetails } = this.props;
		const loaded = this.checkIfLoaded();
		if (!loaded) return null;
		// Confirm this
		const latitude = orderDetails.getIn(['startPoint', 'latitude']);
		const longitude = orderDetails.getIn(['startPoint', 'longitude']);
		return latitude ? (
			<div className='map-section'>
				<div className='map-white-overlay' />
				<Gmaps
					lat={latitude}
					lng={longitude}
					height={'15em'}
					zoom={12}
					loadingMessage={''}
					params={GMAPS_PARAM}
					options={{
						scrollwheel: false,
						mapTypeControl: false,
						fullscreenControlOptions: false,
						zoomControlOptions: false,
						fullscreenControl: false,
						zoomControl: false,
						disableDefaultUI: true,
					}}
				>
					<Marker lat={latitude} lng={longitude} />
				</Gmaps>
			</div>
		) : null;
	}

	getModifyCancelBookingSection() {
		const loaded = this.checkIfLoaded();
		if (!loaded) return null;
		if (!this.checkIfUpcoming() || this.isCancelled()) return null;
		return (
			<div className='button-set'>
				<div
					className='modify-booking'
					onClick={() => {
						openChatWithCustomMessage(
							this.getOrderDetailsForZopim('modify'),
						);
					}}
				>
					<span>Modify Reservation</span>
				</div>
				<div
					className='cancel-booking'
					onClick={() => {
						openChatWithCustomMessage(
							this.getOrderDetailsForZopim('cancel'),
						);
					}}
				>
					<span>Cancel Reservation</span>
				</div>
			</div>
		);
	}

	getDownloadMailTicketSection() {
		const loaded = this.checkIfLoaded();
		if (!loaded) return null;
		if (this.isCancelled()) return null;
		return (
			<div className='button-set'>
				<div className='modify-booking'>
					<span>Download Ticket</span>
				</div>
				<div className='cancel-booking'>
					<span>Mail Ticket</span>
				</div>
			</div>
		);
	}

	getOrderDetailsForZopim(action) {
		const { orderDetails } = this.props;
		const loaded = this.checkIfLoaded();
		const orderId = loaded ? orderDetails.get('id') : null;
		return `Hey I'd like to ${action} my reservation. (Id: ${orderId})`;
	}

	getUserEmail = () =>
		this.checkIfLoaded() ? this.props.orderDetails.get('emailId') : null;

	isCancelled() {
		const { orderDetails } = this.props;
		return orderDetails.get('orderStatus') === ORDER_STATUS_TYPES.CANCELLED;
	}

	checkIfLoaded() {
		const { orderDetails, isFetchingOrderDetails } = this.props;
		return !isFetchingOrderDetails && orderDetails;
	}

	checkIfUpcoming() {
		const { orderDetails } = this.props;
		return !orderDetails.get('elapsed');
	}

	render() {
		const {
			isFetchingOrderDetails,
			orderDetails,
			isDigitalExperience,
		} = this.props;
		const loaded = this.checkIfLoaded();
		let orderStatusText;
		if (loaded) {
			orderStatusText = orderDetails.get('orderStatus');
		}
		return (
			<div className='card-expanded-wrapper'>
				{
					<OrderStatusSection
						isFetching={isFetchingOrderDetails}
						orderStatusText={orderStatusText}
						email={this.getUserEmail()}
					/>
				}
				{/* this.getDownloadMailTicketSection() */}``
				{this.getOrderDetailsSection()}
				<Conditional if={!isDigitalExperience}>
					{this.getMapsSection()}
				</Conditional>
				{this.getModifyCancelBookingSection()}
			</div>
		);
	}
}

OrderCardPopup.propTypes = {
	orderId: PropTypes.number,
	orderDetails: PropTypes.object,
	isFetchingOrderDetails: PropTypes.bool,
	onMountDispatch: PropTypes.func,
	isDiscountedFutures: PropTypes.bool,
	isDigitalExperience: PropTypes.bool,
};

const mapStateToProps = state => ({
	orderDetails: getOrderDetails(state),
	isFetchingOrderDetails: getIsFetchingOrderDetails(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch(id) {
		dispatch(fetchOrderDetails(id));
	},
});

const OrderCardPopupContainer = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(OrderCardPopup),
);

export default OrderCardPopupContainer;
