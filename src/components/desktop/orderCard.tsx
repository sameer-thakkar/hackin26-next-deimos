import React from 'react';
import AnimateHeight from 'react-animate-height';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { Image } from '@headout/aer';

import OrderDetails from 'Containers/desktop/orderDetails';

import Conditional from 'Components/common/conditional';

import { Chevron } from 'Assets/commonSvgs';
import { BackIconSvg } from 'Assets/svg/desktop/bookingPage';
import {
	CrossIconSvg,
	MailIconSvg,
	WaitIconSvg,
} from 'Assets/svg/orderStatusSection';

import { openChatWithCustomMessage } from 'Utils/chatUtils';
import {
	format,
	getLocalTimezoneSuffix,
	localDateTimetoJSDate,
	toLocalDateTime,
} from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import { getPrimaryImageUrl } from 'Utils/productUtils';
import { getOrderDetails, getProduct } from 'Utils/stateUtils';

import { fetchOrderDetails } from 'Thunks/order';
import { fetchProduct } from 'Thunks/product';

import {
	DIGITAL_EXPERIENCE_CITY_CODE,
	ORDER_STATUS_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import LSpan from '../common/localizedTags/localizedSpan';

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

type OrderCardSectionProps = {
	id: string;
	itineraryId: number;
	orderCard?: any;
	isOpen?: boolean;
	onClickOpen?: (...args: any[]) => any;
	onClickClose?: (...args: any[]) => any;
	citiesMap?: any;
	product?: any;
	getProduct: (...args: any[]) => any;
	getOrderDetails: (...args: any[]) => any;
	isAnyOtherCardOpen?: boolean;
	orderDetailsList: any[];
};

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
}: OrderCardSectionProps) => {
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
	const { uiOrderId } = orderDetailsList?.[0] || {};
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
	const isComboBooking = orderDetailsList?.length > 1;

	const getBookingSplitUp = (splitUpInfo: any) =>
		Object.entries(splitUpInfo)
			?.map(e => `${e[1]} ${e[0]}`)
			.join(', ');

	const getSplitUpInfo = ({ groupBooking, groupSize, bookingSplitUp }: any) =>
		groupBooking
			? `Group: ${groupSize}`
			: getBookingSplitUp(bookingSplitUp);

	const getOrderStatusText = (status: any) => {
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

	const getOrderDetailsForZopim = (action: any) =>
		`Hey I'd like to ${action} my reservation. (Id: ${itineraryId})`;

	const getCityName = (cityCode: any) =>
		citiesMap?.[cityCode]?.displayName?.toUpperCase() || '';

	const getTourReservations = () => {
		if (!isComboBooking || isOpen) return null;

		return orderDetailsList.map((orderDetails, i) => {
			const { variantName, orderStatus } = orderDetails;
			const handleClick = () => {
				if (isOpen) return;
				selectTourIndex(i);
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
									// @ts-expect-error TS(2322): Type '((...args: any[]) => any) | null | undefined... Remove this comment to see the full error message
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
							orderDetails={orderDetailsList?.[tourIndex || 0]}
							isDigitalExperience={isDigitalExperience}
							isComboBooking={isComboBooking}
						/>
					</AnimateHeight>
				</div>
			</div>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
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
