import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import AnimateHeight from 'react-animate-height';
import { connect } from 'react-redux';
import { fromJS, List } from 'immutable';
import { Image } from '@headout/aer';
import {
	format,
	getLocalTimezoneSuffix,
	localDateTimetoJSDate,
	toLocalDateTime,
} from 'Utils/dateUtils';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import OrderDetails from 'Containers/desktop/orderDetails';
import {
	DIGITAL_EXPERIENCE_CITY_CODE,
	ORDER_STATUS_TYPES,
} from 'Constants/constants';
import { openChatWithCustomMessage } from 'Utils/chatUtils';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import {
	CrossIconSvg,
	MailIconSvg,
	WaitIconSvg,
} from 'Assets/svg/orderStatusSection';
import { BackIconSvg } from 'Assets/svg/desktop/bookingPage';
import { fetchProduct } from 'Thunks/product';
import { getOrderDetails, getProduct } from 'Utils/stateUtils';
import { getPrimaryImageUrl } from 'Utils/productUtils';
import { formatPrice } from 'Utils/gen';
import { fetchOrderDetails } from 'Thunks/order';
import Conditional from 'Components/common/conditional';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { Chevron } from 'Assets/commonSvgs';

const TourReservationsWrapper = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
`;

const TourReservation = styled.div`
	padding-bottom: 2.4rem;
	margin-bottom: 2.4rem;
	border-bottom: 1px dashed ${colors.GREY.E2};

	&:last-child {
		padding-bottom: 0;
		margin-bottom: 0;
		border-bottom: none;
	}

	.tour-name {
		font-family: ${fonts.GRAPHIK};
		font-size: 1.6rem;
		line-height: 2.4rem;
		margin-bottom: 0.8rem;
		font-weight: 500;
	}

	.view-reservation {
		display: flex;
		align-items: center;
		margin-top: 2.8rem;
		cursor: pointer;

		span {
			color: ${colors.PURPS};
		}

		svg {
			margin-left: 0.8rem;
			width: 1.25rem;
			height: 1.25rem;
		}
	}
`;

const OrderCardSection = ({
	id,
	itineraryId,
	getProduct,
	getOrderDetails,
	orderCard,
	citiesMap,
	isOpen,
	isAnyOtherCardOpen,
	onClickOpen,
	onClickClose,
	product,
	orderDetailsList,
}) => {
	React.useEffect(() => {
		getProduct({ id });
	}, [getProduct, id]);

	React.useEffect(() => {
		if (!orderDetailsList) {
			getOrderDetails(itineraryId);
		}
	}, [getOrderDetails, itineraryId, orderDetailsList]);

	const [tourIndex, selectTourIndex] = React.useState(0);

	if (!orderCard || !orderDetailsList) return null;

	const {
		startDate: tempStartDate,
		startTime: tempStartTime,
		cityCode,
		pricePayed,
		pricePayedCurrency,
		productName,
		variantName,
		elapsed,
		orderStatus,
	} = orderCard;
	const { uiOrderId } = orderDetailsList?.first() || {};
	const isDigitalExperience = cityCode === DIGITAL_EXPERIENCE_CITY_CODE;
	const { date: startDate, time: startTime } = isDigitalExperience
		? toLocalDateTime(tempStartDate, tempStartTime, 'UTC')
		: { date: tempStartDate, time: tempStartTime };
	const timezoneSuffix = isDigitalExperience ? getLocalTimezoneSuffix() : '';
	const dateTime = localDateTimetoJSDate(startDate, startTime);
	const date = format(dateTime, "d mmm 'yy");
	const time = format(dateTime, 'h:MM tt');
	const imageUrl =
		!!product &&
		getImgixImageUrlFixed({
			url: getPrimaryImageUrl(product),
			width: 480,
			compression: 30,
		});
	const isComboBooking = orderDetailsList?.size > 1;

	const getBookingSplitUp = splitUpInfo =>
		splitUpInfo
			?.entrySeq()
			.map(e => `${e[1]} ${e[0]}`)
			.join(', ');

	const getSplitUpInfo = ({ groupBooking, groupSize, bookingSplitUp }) =>
		groupBooking
			? `Group: ${groupSize}`
			: getBookingSplitUp(bookingSplitUp);

	const getOrderStatusText = status => {
		switch (status) {
			case ORDER_STATUS_TYPES.PENDING:
				return (
					<div className='status-section yellow'>
						<WaitIconSvg />
						<LSpan className='status-text'>
							{strings.BPOC_STATUS.PENDING.bookingProcessStatus}
						</LSpan>
					</div>
				);
			case ORDER_STATUS_TYPES.COMPLETED:
				return (
					<div className='status-section green'>
						<MailIconSvg />
						<LSpan className='status-text'>
							{strings.BPOC_STATUS.COMPLETED.statusText}
						</LSpan>
					</div>
				);
			case ORDER_STATUS_TYPES.CANCELLED:
				return (
					<div className='status-section red'>
						<CrossIconSvg />
						<LSpan className='status-text'>
							{strings.BPOC_STATUS.CANCELLED.statusText}
						</LSpan>
					</div>
				);
			default:
				return status;
		}
	};

	const getOrderDetailsForZopim = action =>
		`Hey I'd like to ${action} my reservation. (Id: ${itineraryId})`;

	const getCityName = cityCode =>
		citiesMap?.get(cityCode)?.get('displayName')?.toUpperCase() || '';

	const getTourReservations = () => {
		if (!isComboBooking || isOpen) return null;

		return orderDetailsList.map((orderDetails, i) => {
			const { variantName, orderStatus } = orderDetails;
			const handleClick = () => {
				if (isOpen) return;
				selectTourIndex(i);
				onClickOpen();
			};

			return (
				<TourReservation key={variantName}>
					<div className='tour-name'>{variantName}</div>
					<div className='order-status'>
						{getOrderStatusText(orderStatus)}
					</div>
					<div className='view-reservation' onClick={handleClick}>
						<LSpan>{strings.BPOC_VIEW_RESERVATION}</LSpan>
						<Chevron
							orientation='right'
							strokeColor={colors.PURPS}
						/>
					</div>
				</TourReservation>
			);
		});
	};

	return (
		<div
			id={`itinerary-id-${itineraryId}`}
			className={
				isAnyOtherCardOpen && !isOpen
					? 'hide-card order-card'
					: 'order-card'
			}
			style={{ scrollMarginTop: isOpen ? '120px' : '20px' }}
		>
			<div
				className={
					isOpen ? 'open card-container' : 'closed card-container'
				}
			>
				<div className='card-content-wrapper'>
					<div className='card-small-wrapper'>
						<div
							className={`card-top-actions ${
								!isOpen ? 'is-closed' : ''
							}`}
						>
							<div
								className={
									isOpen ? 'back-card' : 'hide-back back-card'
								}
								onClick={onClickClose}
							>
								<span>
									<BackIconSvg />
								</span>
							</div>
						</div>
						<div className='city-name'>
							<span>{getCityName(cityCode)}</span>
						</div>
						<div className='product-name-price-info'>
							<div className='product-name'>
								<span>{productName}</span>
							</div>
							<div className='price'>
								{formatPrice(pricePayed, pricePayedCurrency)}
							</div>
						</div>
						<Conditional if={!isComboBooking}>
							<div className='time-tour-info'>
								<span className='date'>{`${date}, `}</span>
								<span className='tour-name'>{` ${time}${timezoneSuffix}, ${variantName}`}</span>
								<div className='splitup-info'>
									<div className='splitup'>
										{getSplitUpInfo(orderCard)}
									</div>
								</div>
							</div>
							<div className='order-status'>
								{!isOpen
									? getOrderStatusText(orderStatus)
									: null}
							</div>
						</Conditional>
						<Conditional if={isComboBooking}>
							<div>
								<LSpan>
									{strings.ITINERARY_ID}: {uiOrderId}
								</LSpan>
							</div>
						</Conditional>
						<Conditional if={imageUrl}>
							<Image
								className='order-card-product-image'
								src={imageUrl}
								alt={productName}
							/>
						</Conditional>
						<div className='modify-view-booking'>
							<Conditional if={!isComboBooking}>
								<Conditional if={!elapsed}>
									<div
										className='modify-booking'
										onClick={() => {
											openChatWithCustomMessage(
												getOrderDetailsForZopim(
													'modify',
												),
											);
										}}
									>
										<LSpan>{strings.CMN_MODIFY}</LSpan>
									</div>
								</Conditional>
								<div
									className='view-booking'
									onClick={!isOpen ? onClickOpen : null}
								>
									<LSpan>
										{strings.BPOC_VIEW_RESERVATION}
									</LSpan>
								</div>
							</Conditional>
							<Conditional if={isComboBooking}>
								<TourReservationsWrapper>
									{getTourReservations()}
								</TourReservationsWrapper>
							</Conditional>
						</div>
					</div>
					<AnimateHeight duration={300} height={isOpen ? 'auto' : 0}>
						<OrderDetails
							orderDetails={fromJS(
								orderDetailsList?.get(tourIndex || 0),
							)}
							isDigitalExperience={isDigitalExperience}
							isComboBooking={isComboBooking}
						/>
					</AnimateHeight>
				</div>
			</div>
		</div>
	);
};

OrderCardSection.propTypes = {
	id: PropTypes.string.isRequired,
	itineraryId: PropTypes.number.isRequired,
	orderCard: PropTypes.object,
	isOpen: PropTypes.bool,
	onClickOpen: PropTypes.func,
	onClickClose: PropTypes.func,
	citiesMap: PropTypes.object,
	product: PropTypes.object,
	orderDetailsList: PropTypes.instanceOf(List),
	getProduct: PropTypes.func.isRequired,
	getOrderDetails: PropTypes.func.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	product: getProduct(state, ownProps.id),
	orderDetailsList: getOrderDetails(state, ownProps.itineraryId),
});

const mapDispatchToProps = {
	getProduct: fetchProduct,
	getOrderDetails: fetchOrderDetails,
};

const OrderCard = connect(
	mapStateToProps,
	mapDispatchToProps,
)(OrderCardSection);

export default OrderCard;
