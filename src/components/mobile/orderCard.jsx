import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { fromJS, List } from 'immutable';
import {
	format,
	getLocalTimezoneSuffix,
	localDateTimetoJSDate,
} from 'Utils/dateUtils';
import { truncateToWord } from 'Utils/stringUtils';
import OrderDetails from 'Containers/mobile/orderDetails';
import {
	DIGITAL_EXPERIENCE_CITY_CODE,
	ORDER_STATUS_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import {
	CrossIconSvg,
	MailIconSvg,
	WaitIconSvg,
} from 'Assets/svg/orderStatusSection';
import { getOrderDetails } from 'Utils/stateUtils';
import { fetchOrderDetails } from 'Thunks/order';
import { Chevron } from 'Assets/commonSvgs';
import colors from 'Static/typography/colors';
import { formatPrice } from 'Utils/gen';
import Conditional from 'Components/common/conditional';
import { CloseSvg } from 'Assets/svg/alert';

const OrderCardSection = ({
	itineraryId,
	orderCard,
	orderDetailsList,
	isOpen,
	onClickOpen,
	onClickClose,
	getOrderDetails,
}) => {
	React.useEffect(() => {
		if (!orderDetailsList) {
			getOrderDetails(itineraryId);
		}
	}, [getOrderDetails, itineraryId, orderDetailsList]);

	const [tourIndex, selectTourIndex] = React.useState(0);

	if (!orderCard || !orderDetailsList) return null;

	const {
		startDate,
		startTime,
		cityCode,
		pricePayed,
		pricePayedCurrency,
		productName,
		variantName,
		orderStatus,
		groupSize,
		groupBooking,
		bookingSplitUp,
	} = orderCard;
	const isDigitalExperience = cityCode === DIGITAL_EXPERIENCE_CITY_CODE;
	const timezoneSuffix = isDigitalExperience ? getLocalTimezoneSuffix() : '';
	const dateTime = localDateTimetoJSDate(startDate, startTime);
	const date = format(dateTime, "d mmm 'yy");
	const time = format(dateTime, 'h:MM tt');
	const isComboBooking = orderDetailsList?.size > 1;
	const splitUp = bookingSplitUp?.toJS();
	const splitUpInfo = groupBooking
		? `Group: ${groupSize}`
		: Object.keys(splitUp)
				?.map(key => `${splitUp[key]} ${key}`)
				.join(', ');

	const close = e => {
		if (isOpen) {
			e.stopPropagation();
			onClickClose();
		}
	};

	const getCloseArrow = () => (
		<div className='close-card' onClick={close}>
			<CloseSvg />
		</div>
	);

	const getOpenArrow = () => (
		<div className='open-card'>
			<Chevron orientation='right' strokeColor={colors.PURPS} />
		</div>
	);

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
						onClick={!isOpen ? onClickOpen : null}
					>
						<div className='name-arrow-info'>
							<div className='product-name'>
								<span>{productName}</span>
							</div>
							<div className='open-close-arrow'>
								{isOpen ? getCloseArrow() : getOpenArrow()}
							</div>
						</div>
						<div className='time-tour-info'>
							<span className='date'>{`${date}, `}</span>
							<span>{`${time}${timezoneSuffix}, ${truncateToWord(
								variantName,
								20,
							)}`}</span>
						</div>
						<div className='splitup-price-info'>
							<div className='splitup'>{splitUpInfo}</div>
							<div className='price'>
								{formatPrice(pricePayed, pricePayedCurrency)}
							</div>
						</div>
						<div className='cuts-and-line'>
							<div className='cut-left' />
							<div className='cut-right' />
						</div>
						<div className='order-status'>
							{!isOpen ? getOrderStatusText(orderStatus) : null}
						</div>
					</div>
					<Conditional if={isOpen}>
						<OrderDetails
							orderDetails={fromJS(
								orderDetailsList?.get(tourIndex || 0),
							)}
							isComboBooking={isComboBooking}
							isDigitalExperience={isDigitalExperience}
						/>
					</Conditional>
				</div>
			</div>
		</div>
	);
};

OrderCardSection.propTypes = {
	itineraryId: PropTypes.number.isRequired,
	orderCard: PropTypes.object,
	isOpen: PropTypes.bool,
	onClickOpen: PropTypes.func,
	onClickClose: PropTypes.func,
	orderDetailsList: PropTypes.instanceOf(List),
	getOrderDetails: PropTypes.func.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	orderDetailsList: getOrderDetails(state, ownProps.itineraryId),
});

const mapDispatchToProps = {
	getOrderDetails: fetchOrderDetails,
};

const OrderCard = connect(
	mapStateToProps,
	mapDispatchToProps,
)(OrderCardSection);

export default OrderCard;
