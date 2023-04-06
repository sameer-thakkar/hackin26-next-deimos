import React from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { Gmaps, Marker } from 'react-gmaps';
import Link from 'next/link';

import Conditional from 'Components/common/conditional';
import LineLoader from 'Components/common/lineLoader';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import OrderStatusSection from 'Components/mobile/orderStatusSection';

import { openChatWithCustomMessage } from 'Utils/chatUtils';
import { format } from 'Utils/dateUtils';

import { GMAPS_PARAM, ORDER_STATUS_TYPES } from 'Constants/constants';
import { strings } from 'Constants/strings';

type Props = {
	orderDetails?: any;
	isComboBooking?: boolean;
	isDigitalExperience?: boolean;
};

const OrderDetails = ({
	orderDetails,
	// @ts-expect-error
	isComboBooking,
	isDigitalExperience,
}: Props) => {
	const orderStatusText = orderDetails?.orderStatus;
	const hasElapsed = orderDetails?.elapsed;
	const isCancelled =
		orderDetails?.orderStatus === ORDER_STATUS_TYPES.CANCELLED;

	const getAddressText = (startPoint: any) => {
		if (!startPoint) return null;

		const {
			addressLine1,
			addressLine2,
			cityName,
			postalCode,
			state,
			countryCode,
			latitude,
			longitude,
		} = startPoint;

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
				<Link
					className='view-in-maps block'
					href={`https://www.google.com/maps/place/${latitude}+${longitude}/@${latitude},${longitude},12z`}
					target='_blank'
					rel='noopener noreferrer'
				>
					<a className='view-in-maps block'>
						<LSpan>{strings.PP_LABEL_VIEW_GMAP}</LSpan>
					</a>
				</Link>
			</div>
		);
	};

	const getOrderDetailsSection = () => {
		let card;
		let cardImageId;
		let funding;
		let last4;
		let method;
		if (orderDetails) {
			card = orderDetails?.card;
			if (card) {
				funding = card?.funding.toLowerCase();
				funding = funding[0].toUpperCase().concat(funding.slice(1));
				last4 = card?.last4.split('').join(' ');
				last4 = last4 ? last4.replace(/^.{4}/g, '* * ') : null;
				cardImageId = `card-${card?.brand
					.replace(/\s/g, '')
					.toLowerCase()}`;
				method = card?.method;
			}
		}

		return (
			<div className='order-details-section'>
				<div className='one-item'>
					<div className='item-heading'>
						<LSpan>{strings.BOOKING_ID}&nbsp;</LSpan>
					</div>
					<div className='item-info'>
						{orderDetails ? (
							<span>{`#${orderDetails?.id}`}</span>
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
									new Date(orderDetails?.time),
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
						{orderDetails?.orderStatus ===
						ORDER_STATUS_TYPES.COMPLETED
							? strings.ORDER_DETAILS_HEADERS.SENT
							: strings.ORDER_DETAILS_HEADERS.WILL_BE_SENT}
					</div>
					<div className='item-info'>
						{orderDetails ? (
							<span>{orderDetails?.emailId}</span>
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
							<span>{orderDetails?.phoneNumber}</span>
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
									? orderDetails?.startPoint?.addressLine1 ||
									  ''
									: getAddressText(orderDetails?.startPoint)}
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

	const getCancellationSection = () => {
		if (!orderDetails || hasElapsed || isCancelled) return null;

		return (
			<div className='cancellation-section'>
				<div
					className='cancel-button'
					onClick={() => {
						openChatWithCustomMessage(
							getOrderDetailsForZopim('cancel'),
						);
					}}
				>
					<span>Cancel</span>
				</div>
			</div>
		);
	};

	const getModifyBookingSection = () => {
		if (!orderDetails || hasElapsed || isCancelled) return null;

		return (
			<div
				className='modify-booking'
				onClick={() => {
					openChatWithCustomMessage(
						getOrderDetailsForZopim('modify'),
					);
				}}
			>
				<span>Modify</span>
			</div>
		);
	};

	const getOrderDetailsForZopim = (action: any) => {
		const itineraryId = orderDetails?.id || null;
		return `Hey I'd like to ${action} my reservation. (Id: ${itineraryId})`;
	};

	return (
		<div className='card-expanded-wrapper'>
			<OrderStatusSection
				orderStatusText={orderStatusText}
				className='from-order-card-popup'
			/>
			{getOrderDetailsSection()}

			<Conditional if={!isDigitalExperience}>
				{getMapsSection()}
			</Conditional>
			{getModifyBookingSection()}
			{getCancellationSection()}
		</div>
	);
};

export default OrderDetails;
