import React from 'react';
import PropTypes from 'prop-types';
import {
	toLocalDateTime,
	getLocalTimezoneSuffix,
	localDateTimetoJSDate,
	format,
} from 'Utils/dateUtils';
import { getImgixCarouselImageUrl } from 'Utils/imageUtils';
import OrderCardPopupContainer from 'Containers/desktop/orderCardPopup';
import {
	DIGITAL_EXPERIENCE_CITY_CODE,
	ORDER_STATUS_TYPES,
	PRODUCT_TAG_TYPE,
} from 'Constants/constants';
import EmbedSVG from '../common/embedSVG';
import { openChatWithCustomMessage } from 'Utils/chatUtils';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';

class OrderCardComponent extends React.Component {
	static propTypes = {
		orderCard: PropTypes.object,
		isOpen: PropTypes.bool,
		isAnyOtherCardOpen: PropTypes.bool,
		onClickOpen: PropTypes.func,
		onClickClose: PropTypes.func,
		citiesMap: PropTypes.object,
	};

	getSvg = svgId => <EmbedSVG path={this.bookingPageSvg} symbolID={svgId} />;

	getBookingSplitUp = splitUpInfo =>
		splitUpInfo &&
		splitUpInfo
			.entrySeq()
			.map(e => `${e[1]} ${e[0]}`)
			.join(', ');

	getSplitUpInfo = ({ groupBooking, groupSize, bookingSplitUp }) =>
		groupBooking
			? `Group: ${groupSize}`
			: this.getBookingSplitUp(bookingSplitUp);

	getOrderStatusText = status => {
		switch (status) {
			case ORDER_STATUS_TYPES.PENDING:
				return (
					<div className='status-section yellow'>
						<EmbedSVG
							path={this.orderStatusSvg}
							symbolID='wait-icon'
						/>
						<LSpan className='status-text'>
							{strings.BPOC_STATUS.PENDING.bookingProcessStatus}
						</LSpan>
					</div>
				);
			case ORDER_STATUS_TYPES.COMPLETED:
				return (
					<div className='status-section green'>
						<EmbedSVG
							path={this.orderStatusSvg}
							symbolID='mail-icon'
						/>
						<LSpan className='status-text'>
							{strings.BPOC_STATUS.COMPLETED.statusText}
						</LSpan>
					</div>
				);
			case ORDER_STATUS_TYPES.CANCELLED:
				return (
					<div className='status-section red'>
						<EmbedSVG
							path={this.orderStatusSvg}
							symbolID='cross-icon'
						/>
						<LSpan className='status-text'>
							{strings.BPOC_STATUS.CANCELLED.statusText}
						</LSpan>
					</div>
				);
			default:
				return status;
		}
	};

	getOrderDetailsForZopim = action => {
		const { orderCard } = this.props;
		const orderId = orderCard.get('id');
		return `Hey I'd like to ${action} my reservation. (Id: ${orderId})`;
	};

	getCityName = cityCode => {
		const { citiesMap } = this.props;
		return citiesMap && citiesMap.hasIn([cityCode, 'displayName'])
			? citiesMap.getIn([cityCode, 'displayName']).toUpperCase()
			: '';
	};

	checkIfUpcoming() {
		const { orderCard } = this.props;
		return !orderCard.get('elapsed');
	}

	bookingPageSvg = require('Static/svg/desktop/booking-page.svg');

	orderStatusSvg = require('Static/svg/order-status-section.svg');

	render() {
		const {
			orderCard,
			isOpen,
			isAnyOtherCardOpen,
			onClickOpen,
			onClickClose,
		} = this.props;
		const {
			productId,
			id: orderId,
			startDate: tempStartDate,
			startTime: tempStartTime,
			bookingType,
		} = orderCard;
		const isDigitalExperience =
			orderCard.get('cityCode') === DIGITAL_EXPERIENCE_CITY_CODE;
		const { date: startDate, time: startTime } = isDigitalExperience
			? toLocalDateTime(tempStartDate, tempStartTime, 'UTC')
			: { date: tempStartDate, time: tempStartTime };
		const timezoneSuffix = isDigitalExperience
			? getLocalTimezoneSuffix()
			: '';
		const isDiscountedFutures = bookingType === PRODUCT_TAG_TYPE.FUTURES;
		const dateTime = localDateTimetoJSDate(startDate, startTime);
		const date = format(dateTime, "d mmm 'yy");
		const time = format(dateTime, 'h:MM tt');
		const backgroundImage = `url(${getImgixCarouselImageUrl(
			`/api/v3/tour-group/get/id/${productId}/image`,
		)})`;
		return (
			<div
				id={`order-id-${orderId}`}
				className={
					isAnyOtherCardOpen && !isOpen
						? 'hide-card order-card'
						: 'order-card'
				}
			>
				<div
					className={
						isOpen ? 'open card-container' : 'closed card-container'
					}
				>
					<div className='card-content-wrapper'>
						<div className='card-small-wrapper'>
							<div className='card-top-actions'>
								<div
									className={
										isOpen
											? 'back-card'
											: 'hide-back back-card'
									}
									onClick={onClickClose}
								>
									<span>{this.getSvg('back-icon')}</span>
								</div>
								{/* <div className='download-ticket'>
									<span>
										&#10515; Download Ticket
									</span>
								</div> */}
							</div>
							<div className='city-name'>
								<span>
									{this.getCityName(
										orderCard.get('cityCode'),
									)}
								</span>
							</div>
							<div className='product-name-price-info'>
								<div className='product-name'>
									<span>{orderCard.get('productName')}</span>
								</div>
								<div className='price'>
									{`${orderCard.getIn([
										'pricePayedCurrency',
										'localSymbol',
									])}${orderCard.get('pricePayed')}`}
								</div>
							</div>
							<div className='time-variant-info'>
								<Conditional if={!isDiscountedFutures}>
									<>
										<span className='date'>{`${date}, `}</span>
										<span className='variant-name'>{` ${time}${timezoneSuffix}, ${orderCard.get(
											'variantName',
										)}`}</span>
									</>
								</Conditional>
								<Conditional if={isDiscountedFutures}>
									<span className='variant-name'>{`${orderCard.get(
										'variantName',
									)}`}</span>
								</Conditional>
								<div className='splitup-info'>
									<div className='splitup'>
										{this.getSplitUpInfo(orderCard)}
									</div>
								</div>
							</div>
							<div className='order-status'>
								{!isOpen
									? this.getOrderStatusText(
											orderCard.get('orderStatus'),
									  )
									: null}
							</div>
							<div
								className='order-card-product-image'
								style={{ backgroundImage }}
							/>
							<div className='modify-view-booking'>
								{this.checkIfUpcoming() ? (
									<div
										className='modify-booking'
										onClick={() => {
											openChatWithCustomMessage(
												this.getOrderDetailsForZopim(
													'modify',
												),
											);
										}}
									>
										<LSpan>{strings.CMN_MODIFY}</LSpan>
									</div>
								) : null}
								<div
									className='view-booking'
									onClick={!isOpen ? onClickOpen : null}
								>
									<LSpan>
										{strings.BPOC_VIEW_RESERVATION}
									</LSpan>
								</div>
							</div>
						</div>
						{isOpen ? (
							<OrderCardPopupContainer
								orderId={orderId}
								isDiscountedFutures={isDiscountedFutures}
								isDigitalExperience={isDigitalExperience}
							/>
						) : null}
					</div>
				</div>
			</div>
		);
	}
}

export default OrderCardComponent;
