import React from 'react';
import PropTypes from 'prop-types';
import { ORDER_STATUS_TYPES } from 'Constants/constants';
import EmbedSVG from 'Components/core/common/embedSVG';
import { openChat } from 'Utils/chatUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

const OrderStatusSection = ({ orderStatusText, className }) => {
	const confirmationPageSvg = require('../../../static/svg/order-status-section.svg');
	let statusText;
	let statusSectionClass;
	let processSectionClass;
	let svgId;
	let bookingProcessStatus;
	let isCancelled = false;
	let paymentStatusClass = 'status-section green';
	let paymentStatus = strings.BPOS_PAYMENT_CONFIRMED;
	switch (orderStatusText) {
		case ORDER_STATUS_TYPES.COMPLETED:
			statusText = strings.BPOC_STATUS.COMPLETED.statusText;
			statusSectionClass = 'status-section green';
			processSectionClass = 'status-section green';
			svgId = 'mail-icon';
			bookingProcessStatus =
				strings.BPOC_STATUS.COMPLETED.bookingProcessStatus;
			break;
		case ORDER_STATUS_TYPES.CANCELLED:
			statusText = strings.BPOC_STATUS.CANCELLED.statusText;
			statusSectionClass = 'status-section red';
			processSectionClass = 'status-section yellow';
			bookingProcessStatus = 'Refunded';
			svgId = 'cross-icon';
			isCancelled = true;
			break;
		case ORDER_STATUS_TYPES.UNCAPTURED:
			paymentStatusClass = 'status-section yellow';
			paymentStatus = strings.BPOS_PAYMENT_UNCAPTURED.STATUS;
			statusText = strings.BPOC_STATUS.PENDING.statusText;
			statusSectionClass = 'status-section gray';
			processSectionClass = 'status-section gray';
			svgId = 'mail-icon';
			bookingProcessStatus =
				strings.BPOC_STATUS.PENDING.bookingProcessStatus;
			break;
		default:
			statusText = strings.BPOC_STATUS.PENDING.statusText;
			statusSectionClass = 'status-section gray';
			processSectionClass = 'status-section yellow';
			svgId = 'mail-icon';
			bookingProcessStatus =
				strings.BPOC_STATUS.PENDING.bookingProcessStatus;
	}

	return (
		<div className={`order-popup-status ${className || ''}`}>
			{/*TODO: Merge this logic in one*/}
			{!isCancelled ? (
				<div>
					<div className={paymentStatusClass}>
						<EmbedSVG
							path={confirmationPageSvg}
							symbolID={'tick-icon'}
						/>
						<LSpan className='status-text'>{paymentStatus}</LSpan>
					</div>
					<div className='line gray' />
					<div className={processSectionClass}>
						<EmbedSVG
							path={confirmationPageSvg}
							symbolID={'wait-icon'}
						/>
						<LSpan className='status-text'>
							{bookingProcessStatus}
						</LSpan>
					</div>
					<div className='line gray' />
				</div>
			) : null}
			<div className={statusSectionClass}>
				<EmbedSVG path={confirmationPageSvg} symbolID={svgId} />
				<span className='status-text'>{statusText}</span>
			</div>
			{isCancelled ? (
				<div>
					<div className='line gray' />
					<div className={processSectionClass}>
						<EmbedSVG
							path={confirmationPageSvg}
							symbolID={'wait-icon'}
						/>
						<LSpan className='status-text'>
							{bookingProcessStatus}
						</LSpan>
					</div>
				</div>
			) : null}
			<div className='need-help' onClick={openChat}>
				<LSpan>{strings.CMN_NEED_HELP}</LSpan>
			</div>
		</div>
	);
};

OrderStatusSection.propTypes = {
	orderStatusText: PropTypes.string,
	isFetching: PropTypes.bool,
	className: PropTypes.string,
	tickets: PropTypes.object,
};

export default OrderStatusSection;
