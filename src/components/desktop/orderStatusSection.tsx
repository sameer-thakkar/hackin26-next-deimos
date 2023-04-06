import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import {
	CrossIconSvg,
	MailIconSvg,
	TickIconSvg,
	WaitIconSvg,
} from 'Assets/svg/orderStatusSection';

import { handleViewTickets } from 'Utils/confirmationScreen';

import { ORDER_STATUS_TYPES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../common/localizedTags/localizedSpan';

const OrderStatusSectionWrapper = styled.div`
	padding-bottom: 4.8rem;

	.status-section,
	.status-section-completed {
		display: flex;
		align-items: center;
		color: ${colors.GREY_DS.G2};

		.status-info {
			margin-left: 1.6rem;
		}

		.status-text {
			display: block;
			margin-bottom: 0.4rem;
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		}

		.sub-status-text {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		}
	}

	.view-tickets-button {
		border-radius: 0.4rem;
		text-transform: capitalize;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
			font-weight: 400 !important;
		}
	}

	border-bottom: 1px solid ${colors.GREY_DS.G6};

	.line.gray {
		margin: 0.8rem 1rem;
		height: 2.4rem;
		border-left: 1px dashed ${colors.GREY_DS.G6};
	}
`;

type Props = {
    orderStatusText?: string;
    isFetching?: boolean;
    email?: string;
    bookingId?: number;
    itineraryId?: number;
    ticketMap?: any;
    isCombo?: boolean;
};

class OrderStatusSection extends React.Component<Props> {

	getEmail = () => this.props.email || ' . . . ';

	getOrderStatusSection = () => {
		const { orderStatusText, bookingId, ticketMap, isCombo, itineraryId } =
			this.props;
		const ticketUrl = ticketMap?.[String(bookingId)]?.url;
		let statusText;
		let statusSectionClass;
		let processSectionClass;
		let OrderStatusIconSvg;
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
				OrderStatusIconSvg = MailIconSvg;
				break;
			case ORDER_STATUS_TYPES.CANCELLED:
				statusText = strings.DPBPOC_STATUS.CANCELLED.statusText;
				subStatusText = strings.DPBPOC_STATUS.CANCELLED.subStatusText;
				statusSectionClass = 'status-section red';
				OrderStatusIconSvg = CrossIconSvg;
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
				OrderStatusIconSvg = MailIconSvg;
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
				OrderStatusIconSvg = MailIconSvg;
		}

		return (
			<OrderStatusSectionWrapper className='order-popup-status'>
				{!isCancelled ? (
					<div>
						<div className={paymentStatusClass}>
							<TickIconSvg />
							<div className='status-info'>
								<LSpan className='status-text'>
									{paymentStatus}
								</LSpan>
								<LSpan className='sub-status-text'>
									{paymentDescription}
								</LSpan>
							</div>
						</div>
						<div className='line gray' />
						<div className={processSectionClass}>
							<WaitIconSvg />
							<div className='status-info'>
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
						</div>
						<div className='line gray' />
					</div>
				) : null}
				<div className={statusSectionClass}>
					<OrderStatusIconSvg />
					<div className='status-info'>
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
							onClick={() =>
								handleViewTickets(ticketUrl, itineraryId)
							}
						>
							<LSpan>{strings.VIEW_TICKETS.toLowerCase()}</LSpan>
						</div>
					</Conditional>
				</div>
				{isCancelled ? (
					<div>
						<div className='line gray' />
						<div className='status-section yellow'>
							<WaitIconSvg />
							<div className='status-info'>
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
					</div>
				) : null}
				<div className='bottom-line' />
			</OrderStatusSectionWrapper>
		);
	};

	render() {
		return this.getOrderStatusSection();
	}
}

export default OrderStatusSection;
