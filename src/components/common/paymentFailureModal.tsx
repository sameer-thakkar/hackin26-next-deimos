import React, { useEffect } from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import Lottie from 'react-lottie';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { Button, getFontDetailsByLabel, TextBlock as Text } from '@headout/aer';

import Modal from 'Components/common/modal';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import LoaderLottie from 'Assets/lottie/loader.json';
import { AlertIconSvg } from 'Assets/svg/alert/AlertIconSvg';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getBooking } from 'Utils/stateUtils';

import { setPaymentError } from 'Actions/booking';

import { BOOKING_STATUS, MODAL_CLOSE_REASON } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from './conditional';

const PaymentStatusModal = styled.div<{ isPending?: boolean }>`
	.core-modal-container .core-modal-content {
		border-radius: 1.5rem;
		min-width: 30vw;
		width: 30vw;
		min-height: ${({ isPending }) => (isPending ? '30%' : '32.5%')};
		justify-content: start;
		padding: 1.6rem;
		text-align: center;
	}

	.slideup-popup-content-wrapper {
		min-height: ${({ isPending }) => (isPending ? '30%' : '25%')};
		max-height: 50%;
		height: auto;
		padding: 0 2rem 2rem;
		text-align: center;

		.slideup-popup-slide-body {
			padding: ${({ isPending }) => (isPending ? '3rem 0 3rem' : '0')};
		}
	}

	.failure-wrapper {
		width: 100%;
	}

	.drawer-container {
		z-index: 1000;
	}

	.alert-icon {
		height: 5rem;
		margin: 3rem auto 1.75rem;
	}

	.loader {
		margin: 5.4rem 0 2rem;
	}

	.modal-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G2};
		text-align: center;
		margin-bottom: 1rem;
	}

	.modal-subtext {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};
		text-align: center;
		margin-bottom: 2.4rem;
		padding: 0 3rem;
	}

	.button-wrapper {
		align-self: center;
		margin: 0 auto;
		width: 38.4rem;
	}

	.popup-header {
		padding: 1.8rem 0 0.6rem;
	}

	@media only screen and (max-width: 768px) {
		.alert-icon {
			height: 4rem;
			margin: 0 auto 1.4rem;
		}

		.loader {
			margin: 1.6rem;
		}

		.modal-heading {
			margin-bottom: 0.67rem;
		}

		.modal-subtext {
			margin-bottom: 0;
			padding: 0 2rem;
		}

		.button-wrapper {
			margin: 2rem 0;
			width: 100%;
		}
	}
`;

const PaymentFailureModal = ({
	bookingStatus,
	booking,
	setPaymentError,
}: any) => {
	const isMobile = !PlatformUtils.isDesktop();
	const { paymentError, userFields } = booking;
	const [eventTriggered, setEventTriggered] = React.useState(false);
	const [nameObject, phoneObject, emailObject] = userFields?.[0] || [];
	const isBookingStatusPending = bookingStatus === BOOKING_STATUS.PENDING;

	const [isPending, setIsPending] = React.useState(isBookingStatusPending);
	const [isOpen, setIsOpen] = React.useState(
		isBookingStatusPending || paymentError,
	);

	useEffect(() => {
		setIsPending(isBookingStatusPending);
		setIsOpen(isBookingStatusPending || paymentError);
	}, [bookingStatus, paymentError, isBookingStatusPending]);

	useEffect(() => {
		if (isOpen && (isPending || !eventTriggered)) {
			trackEvent({
				eventName: 'Checkout Processing Transaction Popup Viewed',
				'Error Message': paymentError?.message,
				'Error Code': paymentError?.code,
				Status: isPending ? 'Pending' : 'Failed',
				name: nameObject?.value,
				phone: phoneObject?.value,
				email: emailObject?.value,
			});
			if (!isPending) {
				setEventTriggered(true);
			}
		}
	}, [isOpen]);

	const closeModal = (cause: any) => {
		const { id } = booking ?? {};

		if (isPending) return;

		const closingMethods = {
			CTA: 'CTA clicked',
			[MODAL_CLOSE_REASON.CLOSE_BUTTON]: 'Close button clicked',
			[MODAL_CLOSE_REASON.CLICK_OUTSIDE]: 'Clicked outside modal',
		};

		trackEvent({
			eventName: 'Checkout Processing Transaction Popup Closed',
			'Error Message': paymentError?.message,
			'Error Code': paymentError?.code,
			'Method Of Closing': closingMethods[cause],
			Status: isPending ? 'Pending' : 'Failed',
			name: nameObject?.value,
			phone: phoneObject?.value,
			email: emailObject?.value,
		});

		setPaymentError({ id, error: null });
	};

	const getModalContent = () => {
		return (
			<div>
				<Conditional if={isPending}>
					<div className='loader'>
						<Lottie
							options={{
								animationData: LoaderLottie,
								renderSettings: {
									preserveAspectRatio: 'xMidYMid slice',
								},
							}}
							height={50}
						/>
					</div>
					<span className='modal-heading'>
						{strings.TRANSACTION_PROCESSING}
					</span>
					<p className='modal-subtext'>{strings.DO_NOT_REFRESH}</p>
				</Conditional>

				<Conditional if={paymentError}>
					<AlertIconSvg className='alert-icon' />
					<span className='modal-heading'>
						{strings.TRANSACTION_FAILED}
					</span>
					<p className='modal-subtext'>
						{strings.PAYMENT_FAILURE_ERROR_MESSAGES[
							paymentError?.code
						] || paymentError?.message}
					</p>
					<div className='button-wrapper'>
						<Button
							width='full'
							tailwind='rounded-lg p-1.5'
							handleClick={() => closeModal('CTA')}
							bgcolor={colors.PURPS}
						>
							<Text
								typeSetLabel={TYPE_LABELS.BUTTON_BIG}
								className='block'
								color='white'
								weight='bold'
								style={{ whiteSpace: 'pre' }}
							>
								{strings.RETRY_PAYMENT}
							</Text>
						</Button>
					</div>
				</Conditional>
			</div>
		);
	};

	return (
		<PaymentStatusModal isPending={isPending}>
			{isMobile ? (
				<Conditional if={isOpen}>
					<SlideUpPopup
						// @ts-expect-error TS(2322): Type '{ children: Element; className: string; onCl... Remove this comment to see the full error message
						className='popup-drawer'
						onClose={closeModal}
						showCloseButton={!isPending}
					>
						{getModalContent()}
					</SlideUpPopup>
				</Conditional>
			) : (
				<Modal
					open={isOpen}
					// @ts-expect-error TS(2769): No overload matches this call.
					showCloseButton={!isPending}
					onRequestClose={closeModal}
				>
					{getModalContent()}
				</Modal>
			)}
		</PaymentStatusModal>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	return { booking: getBooking(state, id) };
};

const mapDispatchToProps = {
	setPaymentError,
};

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(PaymentFailureModal),
);
