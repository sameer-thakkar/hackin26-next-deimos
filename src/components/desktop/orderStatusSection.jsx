import React from 'react';
import PropTypes from 'prop-types';
import { ORDER_STATUS_TYPES } from 'Constants/constants';
import EmbedSVG from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

class OrderStatusSection extends React.Component {
	static propTypes = {
		orderStatusText: PropTypes.string,
		isFetching: PropTypes.bool,
		email: PropTypes.string,
		tickets: PropTypes.object,
	};

	getSvg = svgId => (
		<EmbedSVG path={this.confirmationPageSvg} symbolID={svgId} />
	);

	getEmail = () => this.props.email || ' . . . ';

	getOrderStatusSection = () => {
		const { orderStatusText, tickets } = this.props;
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
					{orderStatusText === ORDER_STATUS_TYPES.COMPLETED &&
					tickets &&
					tickets.url ? (
						<div
							className='view-tickets-button'
							onClick={() => this.handleViewTickets(tickets.url)}
						>
							<LSpan>{strings.CNF_PAGE.VIEW_TICKETS}</LSpan>
						</div>
					) : null}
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

	confirmationPageSvg = require('../../../static/svg/order-status-section.svg');

	render() {
		return this.getOrderStatusSection();
	}
}

export default OrderStatusSection;
