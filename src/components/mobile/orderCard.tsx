import React from 'react';
import { connect } from 'react-redux';

import OrderDetails from 'Containers/mobile/orderDetails';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { Chevron } from 'Assets/commonSvgs';
import { CloseSvg } from 'Assets/svg/alert/CloseSvg';
import {
	CrossIconSvg,
	MailIconSvg,
	WaitIconSvg,
} from 'Assets/svg/orderStatusSection';

import {
	format,
	getLocalTimezoneSuffix,
	localDateTimetoJSDate,
} from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import { getOrderDetails } from 'Utils/stateUtils';
import { truncateToWord } from 'Utils/stringUtils';

import { fetchOrderDetails } from 'Thunks/order';

import {
	DIGITAL_EXPERIENCE_CITY_CODE,
	ORDER_STATUS_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

type OrderCardSectionProps = {
	itineraryId: number;
	orderCard?: any;
	isOpen?: boolean;
	onClickOpen?: (...args: any[]) => any;
	onClickClose?: (...args: any[]) => any;
	getOrderDetails: (...args: any[]) => any;
	orderDetailsList?: any[];
};

const OrderCardSection = ({
	itineraryId,
	orderCard,
	orderDetailsList,
	isOpen,
	onClickOpen,
	onClickClose,
	getOrderDetails,
}: OrderCardSectionProps) => {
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
	const isComboBooking = orderDetailsList?.length > 1;
	const splitUp = bookingSplitUp;
	const splitUpInfo = groupBooking
		? `Group: ${groupSize}`
		: Object.keys(splitUp)
				?.map(key => `${splitUp[key]} ${key}`)
				.join(', ');

	const close = (e: any) => {
		if (isOpen) {
			e.stopPropagation();
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
						// @ts-expect-error TS(2322): Type '((...args: any[]) => any) | null | undefined... Remove this comment to see the full error message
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
							orderDetails={orderDetailsList?.[tourIndex || 0]}
							isComboBooking={isComboBooking}
							isDigitalExperience={isDigitalExperience}
						/>
					</Conditional>
				</div>
			</div>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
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
