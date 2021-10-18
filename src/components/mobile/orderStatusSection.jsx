import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { ORDER_STATUS_TYPES } from 'Constants/constants';
import EmbedSVG from '../common/embedSVG';
import { openChat } from 'Utils/chatUtils';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import { TickIconSvg, WaitIconSvg } from 'Assets/svg/orderStatusSection';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const OrderPopupStatus = styled.div`
	padding: 0 0 3.2rem;
	margin: 0 2.4rem;
	border-bottom: 1px dashed ${colors.GREY_DS.G6};

	.status-section {
		svg {
			width: 1.6rem;
			height: 1.6rem;
			flex-shrink: 0;
		}

		> div {
			margin-left: 1.2rem;
			display: flex;
			flex-direction: column;

			.status-text {
				color: ${colors.GREY_DS.G2};
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			}

			.status-desc {
				color: ${colors.GREY_DS.G2};
				margin-top: 0.4rem;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			}
		}
	}

	.need-help {
		right: 0;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		}
	}

	.line.gray {
		margin: 0.8rem 0.5rem;
		border-left: 1px dashed ${colors.GREY_DS.G6};
	}
`;

const OrderStatusSection = ({ orderStatusText, className, email }) => {
	const getEmail = () => email || ' . . . ';

	const confirmationPageSvg = require('Static/svg/order-status-section.svg');
	let statusText;
	let subStatusText;
	let statusSectionClass;
	let processSectionClass;
	let svgId;
	let bookingProcessStatus;
	let isCancelled = false;
	let paymentStatusClass = 'status-section green';
	let paymentStatus = strings.BPOS_PAYMENT_CONFIRMED;
	let paymentDescription = strings.formatString(
		strings.DPBPOC_STATUS.COMPLETED.subStatusText,
		getEmail(),
	);

	switch (orderStatusText) {
		case ORDER_STATUS_TYPES.COMPLETED:
			statusText = strings.BPOC_STATUS.COMPLETED.statusText;
			subStatusText = strings.formatString(
				strings.DPBPOC_STATUS.COMPLETED.subStatusText,
				getEmail(),
			);
			statusSectionClass = 'status-section green';
			processSectionClass = 'status-section green';
			svgId = 'mail-icon';
			bookingProcessStatus =
				strings.BPOC_STATUS.COMPLETED.bookingProcessStatus;
			break;
		case ORDER_STATUS_TYPES.CANCELLED:
			statusText = strings.BPOC_STATUS.CANCELLED.statusText;
			subStatusText = strings.DPBPOC_STATUS.CANCELLED.subStatusText;
			statusSectionClass = 'status-section red';
			processSectionClass = 'status-section yellow';
			bookingProcessStatus = 'Refunded';
			svgId = 'cross-icon';
			isCancelled = true;
			break;
		case ORDER_STATUS_TYPES.UNCAPTURED:
			paymentStatusClass = 'status-section yellow';
			paymentStatus = strings.BPOS_PAYMENT_UNCAPTURED.STATUS;
			paymentDescription = strings.BPOS_PAYMENT_UNCAPTURED.DESCRIPTION;
			statusText = strings.BPOC_STATUS.PENDING.statusText;
			subStatusText = strings.formatString(
				strings.DPBPOC_STATUS.PENDING.subStatusText,
				getEmail(),
			);
			statusSectionClass = 'status-section gray';
			processSectionClass = 'status-section gray';
			svgId = 'mail-icon';
			bookingProcessStatus =
				strings.BPOC_STATUS.PENDING.bookingProcessStatus;
			break;
		default:
			statusText = strings.BPOC_STATUS.PENDING.statusText;
			subStatusText = strings.formatString(
				strings.DPBPOC_STATUS.PENDING.subStatusText,
				getEmail(),
			);
			statusSectionClass = 'status-section gray';
			processSectionClass = 'status-section yellow';
			svgId = 'mail-icon';
			bookingProcessStatus =
				strings.BPOC_STATUS.PENDING.bookingProcessStatus;
	}

	return (
		<OrderPopupStatus className={`order-popup-status ${className || ''}`}>
			{/*TODO: Merge this logic in one*/}
			{!isCancelled ? (
				<div>
					<div className={paymentStatusClass}>
						<TickIconSvg />
						<div>
							<LSpan className='status-text'>
								{paymentStatus}
							</LSpan>
							<LSpan className='status-desc'>
								{paymentDescription}
							</LSpan>
						</div>
					</div>
					<div className='line gray' />
					<div className={processSectionClass}>
						<WaitIconSvg />
						<div>
							<LSpan className='status-text'>
								{bookingProcessStatus}
							</LSpan>
							<LSpan className='status-desc'>
								{strings.DPBPOC_TEXT.PENDING}
							</LSpan>
						</div>
					</div>
					<div className='line gray' />
				</div>
			) : null}
			<div className={statusSectionClass}>
				<EmbedSVG path={confirmationPageSvg} symbolID={svgId} />
				<div>
					<span className='status-text'>{statusText}</span>
					<LSpan className='status-desc'>{subStatusText}</LSpan>
				</div>
			</div>
			{isCancelled ? (
				<div>
					<div className='line gray' />
					<div className={processSectionClass}>
						<WaitIconSvg />
						<div>
							<LSpan className='status-text'>
								{bookingProcessStatus}
							</LSpan>
							<LSpan className='status-desc'>
								{strings.DPBPOC_TEXT.CANCELLED}
							</LSpan>
						</div>
					</div>
				</div>
			) : null}
			<div className='need-help' onClick={openChat}>
				<LSpan>{strings.CMN_NEED_HELP}</LSpan>
			</div>
		</OrderPopupStatus>
	);
};

OrderStatusSection.propTypes = {
	orderStatusText: PropTypes.string,
	isFetching: PropTypes.bool,
	className: PropTypes.string,
	tickets: PropTypes.object,
};

export default OrderStatusSection;
