import React from 'react';
import PropTypes from 'prop-types';
import { browserHistory } from 'react-router';
import DateUtils from 'Utils/dateUtils';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { openChat } from 'Utils/chatUtils';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import EmbedSVG from 'Components/core/common/embedSVG';

export default class BookingFlowHeader extends React.PureComponent {
	static propTypes = {
		date: PropTypes.string,
		time: PropTypes.string,
		stage: PropTypes.string.isRequired,
		timeZone: PropTypes.string,
		id: PropTypes.string.isRequired,
	};

	constructor(props) {
		super(props);
		this.chatSvg = require('Static/svg/chat.svg');
	}

	onDateClick = () => {
		const stagePrefixUpperCase = this.getStagePrefixUpperCase();
		browserHistory.replace(
			getBookingFlowUrl({
				productId: this.props.id,
				stage: BOOKING_FLOW_STAGE[`${stagePrefixUpperCase}_SELECT`],
			}),
		);
	};

	onTimeClick = () => {
		const stagePrefixUpperCase = this.getStagePrefixUpperCase();
		browserHistory.replace(
			getBookingFlowUrl({
				productId: this.props.id,
				stage: BOOKING_FLOW_STAGE[`${stagePrefixUpperCase}_VARIANT`],
			}),
		);
	};

	onDetailsClick = () => {
		const stagePrefixUpperCase = this.getStagePrefixUpperCase();
		browserHistory.replace(
			getBookingFlowUrl({
				productId: this.props.id,
				stage: BOOKING_FLOW_STAGE[`${stagePrefixUpperCase}_CHECKOUT`],
			}),
		);
	};

	getStagePrefixUpperCase = () => {
		const { stage } = this.props;
		const stagePrefix = stage.split('-')[0];
		return stagePrefix.toUpperCase();
	};

	render() {
		const { timeZone, stage } = this.props;
		let { date, time } = this.props;
		let details;
		switch (stage) {
			case BOOKING_FLOW_STAGE.SEATMAP_SELECT:
			case BOOKING_FLOW_STAGE.SVG_SELECT:
				date = 'Date';
				time = 2;
				details = 3;
				break;
			case BOOKING_FLOW_STAGE.SEATMAP_VARIANT:
			case BOOKING_FLOW_STAGE.SVG_VARIANT:
				date = DateUtils.format(date, 'dd mmm', timeZone);
				time = time ? DateUtils.formatTime(time) : 'Time';
				details = 3;
				break;
			case BOOKING_FLOW_STAGE.SEATMAP_CHECKOUT:
			case BOOKING_FLOW_STAGE.SVG_CHECKOUT:
			case BOOKING_FLOW_STAGE.SEATMAP_PAYMENT:
			case BOOKING_FLOW_STAGE.SVG_PAYMENT:
				date = DateUtils.format(date, 'dd mmm', timeZone);
				time = DateUtils.formatTime(time);
				details = 'Details';
				break;
			default:
		}
		// Can be seatmap-* svg-*
		const stagePrefixUpperCase = this.getStagePrefixUpperCase();
		return (
			<div className='booking-flow-wrapper'>
				<div className='booking-flow-container'>
					<div
						onClick={this.onDateClick}
						className={`booking-flow-label ${
							stage ===
							BOOKING_FLOW_STAGE[`${stagePrefixUpperCase}_SELECT`]
								? 'current'
								: ''
						}
						${
							stage !==
							BOOKING_FLOW_STAGE[`${stagePrefixUpperCase}_SELECT`]
								? 'done'
								: ''
						}`}
					>
						<span>{date}</span>
					</div>
					<div
						onClick={this.onTimeClick}
						className={`booking-flow-label ${
							stage ===
							BOOKING_FLOW_STAGE[
								`${stagePrefixUpperCase}_VARIANT`
							]
								? 'current'
								: ''
						} ${
							stage ===
								BOOKING_FLOW_STAGE[
									`${stagePrefixUpperCase}_CHECKOUT`
								] ||
							stage ===
								BOOKING_FLOW_STAGE[
									`${stagePrefixUpperCase}_PAYMENT`
								]
								? 'done'
								: ''
						}`} // eslint-disable-line max-len
					>
						<span>{time}</span>
					</div>
					<div
						onClick={this.onDetailsClick}
						className={`booking-flow-label ${
							stage ===
							BOOKING_FLOW_STAGE[
								`${stagePrefixUpperCase}_CHECKOUT`
							]
								? 'current'
								: ''
						} ${
							stage ===
							BOOKING_FLOW_STAGE[
								`${stagePrefixUpperCase}_PAYMENT`
							]
								? 'done'
								: ''
						}`} // eslint-disable-line max-len
					>
						<span>{details}</span>
					</div>
				</div>
				<a className='header-chat block float-right' onClick={openChat}>
					<EmbedSVG path={this.chatSvg} symbolID='header-chat' />
				</a>
			</div>
		);
	}
}
