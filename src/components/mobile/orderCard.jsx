import React from 'react';
import PropTypes from 'prop-types';
import {
	toLocalDateTime,
	getLocalTimezoneSuffix,
	localDateTimetoJSDate,
	format,
} from 'Utils/dateUtils';
import { truncateToWord } from 'Utils/stringUtils';
import OrderCardPopupContainer from 'Containers/mobile/orderCardPopup';
import {
	DIGITAL_EXPERIENCE_CITY_CODE,
	ORDER_STATUS_TYPES,
	PRODUCT_TAG_TYPE,
} from 'Constants/constants';
import EmbedSVG from '../common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import Conditional from '../common/conditional';

class OrderCardComponent extends React.Component {
	static propTypes = {
		orderCard: PropTypes.object,
		isOpen: PropTypes.bool,
		onClickOpen: PropTypes.func,
		onClickClose: PropTypes.func,
	};

	constructor(props, context) {
		super(props, context);
		this.bookingPageSvg = require('Static/svg/mobile/booking-page.svg');
		this.orderStatusSvg = require('Static/svg/order-status-section.svg');
	}

	onClickOpen = () => {
		this.props.onClickOpen(this.props.orderCard.get('id'));
	};

	onClickClose = e => {
		e.stopPropagation();
		this.props.onClickClose(this.props.orderCard.get('id'));
	};

	getSvg = svgId => <EmbedSVG path={this.bookingPageSvg} symbolID={svgId} />;

	getCloseArrow = () => (
		<div className='close-card' onClick={this.onClickClose}>
			{this.getSvg('cross-icon')}
		</div>
	);

	getOpenArrow = () => (
		<div className='open-card'>{this.getSvg('right-arrow')}</div>
	);

	getBookingSplitUp = splitUpInfo =>
		Object.keys(splitUpInfo)
			.map(key => `${splitUpInfo[key]} ${key}`)
			.join(', ');

	getSplitUpInfo = orderCard => {
		const isGroupBooking = orderCard.get('groupBooking');
		if (isGroupBooking) {
			return `Group: ${orderCard.get('groupSize')}`;
		}
		return this.getBookingSplitUp(orderCard.get('bookingSplitUp').toJS());
	};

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

	componentName = 'order-card';

	render() {
		const { orderCard, isOpen } = this.props;
		const tempStartDate = orderCard.get('startDate');
		const tempStartTime = orderCard.get('startTime');
		const isDigitalExperience =
			orderCard.get('cityCode') === DIGITAL_EXPERIENCE_CITY_CODE;
		const { date: startDate, time: startTime } = isDigitalExperience
			? toLocalDateTime(tempStartDate, tempStartTime, 'UTC')
			: { date: tempStartDate, time: tempStartTime };
		const timezoneSuffix = isDigitalExperience
			? getLocalTimezoneSuffix()
			: '';
		const { bookingType } = orderCard;
		const isDiscountedFutures = bookingType === PRODUCT_TAG_TYPE.FUTURES;
		const dateTime = localDateTimetoJSDate(
			orderCard.get('startDate'),
			orderCard.get('startTime'),
		);
		const date = format(dateTime, "d mmm 'yy");
		const time = format(dateTime, 'h:MM tt');
		return (
			<div className='order-card'>
				<div
					className={
						isOpen ? 'open card-container' : 'closed card-container'
					}
				>
					<div className='card-content-wrapper'>
						<div
							className='card-small-wrapper'
							onClick={!isOpen ? this.onClickOpen : null}
						>
							<div className='name-arrow-info'>
								<div className='product-name'>
									<span>{orderCard.get('productName')}</span>
								</div>
								<div className='open-close-arrow'>
									{isOpen
										? this.getCloseArrow()
										: this.getOpenArrow()}
								</div>
							</div>
							<Conditional if={!isDiscountedFutures}>
								<div className='time-variant-info'>
									<span className='date'>{`${date}, `}</span>
									<span>{`${time}${timezoneSuffix}, ${truncateToWord(
										orderCard.get('variantName'),
										20,
									)}`}</span>
								</div>
							</Conditional>
							<Conditional if={isDiscountedFutures}>
								<div className='time-variant-info'>
									<span>{`${truncateToWord(
										orderCard.get('variantName'),
										20,
									)}`}</span>
								</div>
							</Conditional>
							<div className='splitup-price-info'>
								<div className='splitup'>
									{this.getSplitUpInfo(orderCard)}
								</div>
								<div className='price'>
									{`${orderCard.getIn([
										'pricePayedCurrency',
										'localSymbol',
									])}${orderCard.get('pricePayed')}`}
								</div>
							</div>
							<div className='cuts-and-line'>
								<div className='cut-left' />
								<div className='cut-right' />
							</div>
							<div className='order-status'>
								{!isOpen
									? this.getOrderStatusText(
											orderCard.get('orderStatus'),
									  )
									: null}
							</div>
						</div>
						{isOpen ? (
							<OrderCardPopupContainer
								orderId={orderCard.get('id')}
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
