import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import {
	CrossIconSvg,
	MailIconSvg,
	TickIconSvg,
	WaitIconSvg,
} from 'Assets/svg/orderStatusSection';

import { openChat } from 'Utils/chatUtils';

import { ORDER_STATUS_TYPES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../common/localizedTags/localizedSpan';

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

type Props = {
    orderStatusText?: string;
    isFetching?: boolean;
    className?: string;
    tickets?: any;
};

// @ts-expect-error TS(2339): Property 'email' does not exist on type 'Props'.
const OrderStatusSection = ({ orderStatusText, className, email }: Props) => {
	const getEmail = () => email || ' . . . ';
	let statusText;
	let subStatusText;
	let statusSectionClass;
	let processSectionClass;
	let OrderStatusIconSvg;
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
			OrderStatusIconSvg = MailIconSvg;
			bookingProcessStatus =
				strings.BPOC_STATUS.COMPLETED.bookingProcessStatus;
			break;
		case ORDER_STATUS_TYPES.CANCELLED:
			statusText = strings.BPOC_STATUS.CANCELLED.statusText;
			subStatusText = strings.DPBPOC_STATUS.CANCELLED.subStatusText;
			statusSectionClass = 'status-section red';
			processSectionClass = 'status-section yellow';
			bookingProcessStatus = 'Refunded';
			OrderStatusIconSvg = CrossIconSvg;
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
			OrderStatusIconSvg = MailIconSvg;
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
			OrderStatusIconSvg = MailIconSvg;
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
				<OrderStatusIconSvg />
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

export default OrderStatusSection;
