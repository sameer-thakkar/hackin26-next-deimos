import React from 'react';
import PropTypes from 'prop-types';
import { ORDER_STATUS_TYPES } from 'Constants/constants';
import EmbedSVG from '../common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import ConfirmationPageSvg from 'Static/svg/order-status-section.svg';
import Conditional from 'Components/common/conditional';

class OrderStatusSection extends React.Component {
	static propTypes = {
		orderStatusText: PropTypes.string,
		isFetching: PropTypes.bool,
		email: PropTypes.string,
		bookingId: PropTypes.number,
		ticketMap: PropTypes.object,
		isCombo: PropTypes.bool,
	};

	getSvg = svgId => <EmbedSVG path={ConfirmationPageSvg} symbolID={svgId} />;

	getEmail = () => this.props.email || ' . . . ';

	getOrderStatusSection = () => {
		const { orderStatusText, bookingId, ticketMap, isCombo } = this.props;
		const ticketUrl = ticketMap?.get(String(bookingId))?.get('url');
		let statusText;
		let statusSectionClass;
		let processSectionClass;
		let svgId;
		let isCancelled = false;
		let subStatusText;
		let paymentStatusClass = 'status-section green';
		let paymentStatus = strings.BPOS_PAYMENT_CONFIRMED;
		let paymentDescription = strings.formatString(
			strings.DPBPOC_STATUS.COMPLETED.subStatusText,
			this.getEmail(),
		);

		switch (orderStatusText) {
			case ORDER_STATUS_TYPES.COMPLETED:
				statusText = strings.formatString(
					strings.DPBPOC_STATUS.COMPLETED.statusText,
				);
				subStatusText = strings.formatString(
					strings.DPBPOC_STATUS.COMPLETED.subStatusText,
					this.getEmail(),
				);
				statusSectionClass = 'status-section-completed green';
				processSectionClass = 'status-section green';
				svgId = 'mail-icon';
				break;
			case ORDER_STATUS_TYPES.CANCELLED:
				statusText = strings.DPBPOC_STATUS.CANCELLED.statusText;
				subStatusText = strings.DPBPOC_STATUS.CANCELLED.subStatusText;
				statusSectionClass = 'status-section red';
				svgId = 'cross-icon';
				isCancelled = true;
				break;
			case ORDER_STATUS_TYPES.UNCAPTURED:
				paymentStatusClass = 'status-section yellow';
				paymentStatus = strings.BPOS_PAYMENT_UNCAPTURED.STATUS;
				paymentDescription =
					strings.BPOS_PAYMENT_UNCAPTURED.DESCRIPTION;
				statusText = strings.formatString(
					strings.DPBPOC_STATUS.PENDING.statusText,
				);
				subStatusText = strings.formatString(
					strings.DPBPOC_STATUS.PENDING.subStatusText,
					this.getEmail(),
				);
				statusSectionClass = 'status-section gray';
				processSectionClass = 'status-section gray';
				svgId = 'mail-icon';
				break;
			default:
				statusText = strings.formatString(
					strings.DPBPOC_STATUS.PENDING.statusText,
				);
				subStatusText = strings.formatString(
					strings.DPBPOC_STATUS.PENDING.subStatusText,
					this.getEmail(),
				);
				statusSectionClass = 'status-section gray';
				processSectionClass = 'status-section yellow';
				svgId = 'mail-icon';
		}
		return (
			<div className='order-popup-status'>
				{!isCancelled ? (
					<div>
						<div className={paymentStatusClass}>
							{this.getSvg('tick-icon')}
							<LSpan className='status-text'>
								{paymentStatus}
							</LSpan>
							<LSpan className='sub-status-text'>
								{paymentDescription}
							</LSpan>
						</div>
						<div className='line gray' />
						<div className={processSectionClass}>
							{this.getSvg('wait-icon')}
							<LSpan className='status-text'>
								{
									strings.BPOC_STATUS.PENDING
										.bookingProcessStatus
								}
							</LSpan>
							<LSpan className='sub-status-text'>
								{strings.DPBPOC_TEXT.PENDING}
							</LSpan>
						</div>
						<div className='line gray' />
					</div>
				) : null}
				<div className={statusSectionClass}>
					<div>
						{this.getSvg(svgId)}
						<LSpan className='status-text'>{statusText}</LSpan>
						<LSpan className='sub-status-text'>
							{subStatusText}
						</LSpan>
					</div>
					<Conditional
						if={
							!isCombo &&
							orderStatusText === ORDER_STATUS_TYPES.COMPLETED &&
							ticketUrl
						}
					>
						<div
							className='view-tickets-button'
							onClick={() => this.handleViewTickets(ticketUrl)}
						>
							<LSpan>{strings.VIEW_TICKETS}</LSpan>
						</div>
					</Conditional>
				</div>
				{isCancelled ? (
					<div>
						<div className='line gray' />
						<div className='status-section yellow'>
							{this.getSvg('wait-icon')}
							<LSpan className='status-text'>
								{
									strings.BPOC_STATUS.CANCELLED
										.bookingProcessStatus
								}
							</LSpan>
							<LSpan className='sub-status-text'>
								{strings.DPBPOC_TEXT.CANCELLED}
							</LSpan>
						</div>
					</div>
				) : null}
				<div className='bottom-line' />
			</div>
		);
	};

	handleViewTickets = url => {
		const ticketTab = window.open(url, '_blank');
		ticketTab.focus();
	};

	render() {
		return this.getOrderStatusSection();
	}
}

export default OrderStatusSection;
