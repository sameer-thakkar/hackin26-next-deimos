import React from 'react';
import PropTypes from 'prop-types';
import { Gmaps, Marker } from 'react-gmaps';
import { format } from 'Utils/dateUtils';
import { openChatWithCustomMessage } from 'Utils/chatUtils';
import { GMAPS_PARAM, ORDER_STATUS_TYPES } from 'Constants/constants';
import LineLoader from 'Components/common/lineLoader';
import OrderStatusSection from 'Components/desktop/orderStatusSection';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';

const OrderDetails = ({
	orderDetails,
	isComboBooking,
	isDigitalExperience,
}) => {
	const isCancelled =
		orderDetails?.get('orderStatus') === ORDER_STATUS_TYPES.CANCELLED;
	const orderStatusText = orderDetails?.get('orderStatus');
	const userEmail = orderDetails?.get('emailId') || null;

	const getAddressText = startPoint => {
		if (!startPoint) return null;

		const {
			addressLine1,
			addressLine2,
			cityName,
			postalCode,
			state,
			countryCode,
		} = startPoint;

		return (
			<div>
				<div className='address-line-one'>{addressLine1}</div>
				<div>{addressLine2}</div>
				<div>
					{cityName ? `${cityName}` : null}
					{state ? `, ${state}` : null}
					{countryCode ? `, ${countryCode} ` : null}
					{postalCode ? `, ${postalCode}` : null}
				</div>
			</div>
		);
	};

	const getOrderDetailsSection = () => {
		let card;
		let cardImageId;
		let funding;
		let last4;
		let method;
		card = orderDetails?.get('card');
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

		return (
			<div className='order-details-section'>
				<div className='one-item'>
					<div className='item-heading'>
						{isComboBooking
							? strings.BOOKING_ID
							: strings.ITINERARY_ID?.toUpperCase()}
					</div>
					<div className='item-info'>
						{orderDetails ? (
							<span>
								{isComboBooking
									? orderDetails.get('bookingId')
									: orderDetails.get('id')}
							</span>
						) : (
							<LineLoader
								style={{ width: '30%', height: '1.4em' }}
							/>
						)}
					</div>
				</div>
				<div className='one-item'>
					<div className='item-heading'>
						{strings.ORDER_DETAILS_HEADERS.DATE}
					</div>
					<div className='item-info'>
						{orderDetails ? (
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
				<div className='one-item'>
					<div className='item-heading'>
						{orderDetails?.get('orderStatus') ===
						ORDER_STATUS_TYPES.COMPLETED
							? strings.ORDER_DETAILS_HEADERS.SENT
							: strings.ORDER_DETAILS_HEADERS.WILL_BE_SENT}
					</div>
					<div className='item-info'>
						{orderDetails ? (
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
						{orderDetails ? (
							<span>{orderDetails.get('phoneNumber')}</span>
						) : (
							<LineLoader
								style={{ width: '45%', height: '1.4em' }}
							/>
						)}
					</div>
				</div>
				<Conditional if={card}>
					<div className='one-item'>
						<div className='item-heading'>
							{strings.ORDER_DETAILS_HEADERS.PAYMENT}
						</div>
						<div className='item-info'>
							{orderDetails ? (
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
				</Conditional>
				<div className='one-item'>
					<div className='item-heading'>
						{strings.ORDER_DETAILS_HEADERS.LOCATION}
					</div>
					<div className='item-info'>
						{orderDetails ? (
							<span>
								{isDigitalExperience
									? orderDetails.getIn(
											['startPoint', 'addressLine1'],
											'',
									  )
									: getAddressText(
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

	const getMapsSection = () => {
		if (!orderDetails) return null;

		const {
			startPoint: { latitude, longitude },
		} = orderDetails;

		return (
			<Conditional if={latitude}>
				<div className='map-section'>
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
			</Conditional>
		);
	};

	const getModifyCancelBookingSection = () => {
		if (!orderDetails) return null;

		if (orderDetails.get('elapsed') || isCancelled) return null;

		return (
			<div className='button-set'>
				<div
					className='modify-booking'
					onClick={() => {
						openChatWithCustomMessage(
							getOrderDetailsForZopim('modify'),
						);
					}}
				>
					<span>Modify Reservation</span>
				</div>
				<div
					className='cancel-booking'
					onClick={() => {
						openChatWithCustomMessage(
							getOrderDetailsForZopim('cancel'),
						);
					}}
				>
					<span>Cancel Reservation</span>
				</div>
			</div>
		);
	};

	const getOrderDetailsForZopim = action => {
		const itineraryId = orderDetails?.get('id') || null;
		return `Hey I'd like to ${action} my reservation. (Id: ${itineraryId})`;
	};

	return (
		<div className='card-expanded-wrapper'>
			{
				<OrderStatusSection
					orderStatusText={orderStatusText}
					email={userEmail}
				/>
			}
			{getOrderDetailsSection()}
			<Conditional if={!isDigitalExperience}>
				{getMapsSection()}
			</Conditional>
			{getModifyCancelBookingSection()}
		</div>
	);
};

OrderDetails.propTypes = {
	orderDetails: PropTypes.object,
	isComboBooking: PropTypes.bool,
	isDigitalExperience: PropTypes.bool,
};

export default OrderDetails;
