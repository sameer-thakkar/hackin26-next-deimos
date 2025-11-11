import { useEffect, useState } from 'react';
import Lottie from 'react-lottie';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import LoaderLottie from 'Assets/lottie/loader.json';
import { AlertIconSvg } from 'Assets/svg/alert/AlertIconSvg';

import { trackEvent } from 'Utils/analytics';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { subscribeEvent, unSubscribeEvent } from 'Utils/eventUtils';
import { getPaymentMethodInfo } from 'Utils/paymentUtils';
import { getSupportedPaymentMethods } from 'Utils/stateUtils';
import { getQueryFromURLByName } from 'Utils/urlUtils';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_STATUS,
	COOKIE,
	customEvents,
	MODAL_CLOSE_REASON,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from './conditional';

const PaymentStatusModal = styled.div<{
	isPending?: boolean;
	hasErrored?: boolean;
}>`
	.core-modal-container .core-modal-content {
		border-radius: 0.9375rem;
		min-width: ${({ isPending, hasErrored }) =>
			isPending && !hasErrored ? '24rem' : '30vw'};
		width: ${({ isPending, hasErrored }) =>
			isPending && !hasErrored ? '24rem' : '30vw'};
		min-height: ${({ isPending, hasErrored }) =>
			isPending && !hasErrored ? '13.625rem' : '0'};
		justify-content: start;
		padding: 1rem;
		text-align: center;
	}

	& > div .slideup-popup-content-wrapper {
		min-height: ${({ isPending }) => (isPending ? '30%' : '25%')};
		max-height: 50%;
		height: auto !important;
		padding: 0 1.25rem 1.25rem;
		text-align: center;

		.slideup-popup-slide-body {
			padding: ${({ isPending }) =>
				isPending ? '1.875rem 0 1.875rem' : '0'};
		}
	}

	.failure-wrapper {
		width: 100%;
	}

	.drawer-container {
		z-index: 1000;
	}

	.alert-icon {
		height: 3.125rem;
		margin: 1.875rem auto 1.0938rem;
	}

	.loader {
		margin: 3.375rem 0 1.25rem;
	}

	.modal-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G2};
		text-align: center;
		margin-bottom: 0.625rem;
	}

	.modal-subtext {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};
		text-align: center;
		margin-bottom: 1.5rem;
		padding: 0 1.875rem;
	}

	.button-wrapper {
		align-self: center;
		margin: 0 auto;
		width: 24rem;

		padding: 0 12px;
	}

	.popup-header {
		padding: 1.125rem 0 0.375rem;
	}

	@media only screen and (max-width: 768px) {
		.alert-icon {
			height: 2.5rem;
			margin: 0 auto 0.875rem;
		}

		.loader {
			margin: 1rem;
		}

		.modal-heading {
			margin-bottom: 0.4188rem;
		}

		.modal-subtext {
			margin-bottom: 0;
			padding: 0 1.25rem;
		}

		.button-wrapper {
			margin: 1.25rem 0;
			width: 100%;
		}
	}
`;

const PaymentFailureModal = ({
	bookingStatus,
	booking,
	setPaymentError,
	location,
	isMobile,
	paymentMethod,
	isRetryPage,
	isPaymentPage,
}: any) => {
	const router = useRouter();
	const { paymentError, userFields, id } = booking;
	const { getStage } = useBookingCardCheckoutContext({ id });
	const [eventTriggered, setEventTriggered] = useState(false);
	const [nameObject, phoneObject, emailObject] = userFields?.[0] || [];
	const supportedPaymentMethods = useSelector(getSupportedPaymentMethods);
	const paymentMethodInfo = getPaymentMethodInfo({
		supportedPaymentMethods,
		paymentMethod: paymentMethod ?? null,
	});
	const redirectType = getQueryFromURLByName(
		typeof window !== 'undefined' ? window?.location : location,
		QUERY_PARAM.REDIRECT,
	);
	const isBookingStatusPending =
		bookingStatus === BOOKING_STATUS.PENDING ||
		redirectType === PAYMENT_METHOD.FPX_ONLINE_BANKING ||
		redirectType === PAYMENT_METHOD.AFFIRM ||
		((paymentMethod === PAYMENT_METHOD.PAYPAL ||
			paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER) &&
			bookingStatus === BOOKING_STATUS.UNCAPTURED);

	const [isPending, setIsPending] = useState(isBookingStatusPending);
	const [isOpen, setIsOpen] = useState(
		isBookingStatusPending || paymentError,
	);

	const shouldRedirectToSelectScreen =
		paymentError?.redirectFlowType === BOOKING_STATUS.SELECT;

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

	useEffect(() => {
		if (
			!isPaymentPage ||
			bookingStatus !== BOOKING_STATUS.PENDING ||
			paymentMethod !== PAYMENT_METHOD.CARD ||
			paymentMethodInfo?.paymentGatewayType !== PAYMENT_GATEWAY_TYPE.ADYEN
		)
			return;
		const openLoadingModal = () => {
			setIsOpen(true);
		};
		const closeLoadingModal = () => {
			setIsOpen(false);
		};
		subscribeEvent(
			customEvents.ADTEN_CHALLENGE_MODAL_OPEN,
			closeLoadingModal,
		);
		subscribeEvent(
			customEvents.ADTEN_CHALLENGE_MODAL_CLOSE,
			openLoadingModal,
		);
		return () => {
			unSubscribeEvent(
				customEvents.ADTEN_CHALLENGE_MODAL_OPEN,
				closeLoadingModal,
			);
			unSubscribeEvent(
				customEvents.ADTEN_CHALLENGE_MODAL_CLOSE,
				openLoadingModal,
			);
		};
	}, [isPaymentPage, bookingStatus, paymentMethod, paymentMethodInfo]);

	const shouldAllowUserToClosePopup = () => {
		const isSeatmapSelectPage =
			router.pathname?.includes(BOOKING_FLOW_STAGE.SEATMAP_SELECT) ||
			router.pathname?.includes(BOOKING_FLOW_STAGE.SEATMAP_VARIANT);

		return !(isPending && !paymentError && !isSeatmapSelectPage);
	};

	const closeModal = (cause: any) => {
		const { id } = booking ?? {};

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

		if (shouldRedirectToSelectScreen) {
			if (isRetryPage) {
				Cookies.remove(COOKIE.RETRY_PAYMENT);
				Cookies.remove(COOKIE.RETRY_PAYMENT_FAILURE_URL);
			}

			const selectScreenUrl = getBookingFlowUrl({
				id,
				lang: router?.query?.lang ?? 'en',
				stage: getStage({ isMobile }),
			});

			return window.location.replace(selectScreenUrl);
		}
	};

	const getModalContent = () => {
		const modalHeading = shouldRedirectToSelectScreen
			? strings.PAYMENT_FAILURE_MODAL.INVENTORY_FAILURE_HEADING
			: strings.TRANSACTION_FAILED;

		const ctaCopy = shouldRedirectToSelectScreen
			? strings.PAYMENT_FAILURE_MODAL.SELECT_CTA_TYPE
			: strings.RETRY;

		return (
			<div>
				<RenderOneOf
					positionalConditions={[paymentError, isPending]}
					noDefault
				>
					<>
						<AlertIconSvg className='alert-icon' />
						<span className='modal-heading'>{modalHeading}</span>
						<p className='modal-subtext'>
							{strings.PAYMENT_FAILURE_ERROR_MESSAGES[
								paymentError?.code as keyof typeof strings.PAYMENT_FAILURE_ERROR_MESSAGES
							] ?? paymentError?.message}
						</p>
						<div className='button-wrapper'>
							<Button
								as={'button'}
								btnType='primary'
								primaryText={ctaCopy}
								onClick={() => closeModal('CTA')}
								role='button'
								aria-label={ctaCopy}
							/>
						</div>
					</>
					<>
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
						<p className='modal-subtext'>
							{strings.DO_NOT_REFRESH}
						</p>
					</>
				</RenderOneOf>
			</div>
		);
	};

	return (
		<PaymentStatusModal isPending={isPending} hasErrored={!!paymentError}>
			{isMobile ? (
				<Conditional if={isOpen}>
					<SlideUpPopup
						// @ts-expect-error TS(2322): Type '{ children: Element; className: string; onCl... Remove this comment to see the full error message
						className='popup-drawer'
						onClose={closeModal}
						showCloseButton={!isPending}
						takeContentHeight
						shouldAllowUserToClosePopup={
							shouldAllowUserToClosePopup
						}
					>
						{getModalContent()}
					</SlideUpPopup>
				</Conditional>
			) : (
				<Modal
					open={isOpen}
					showCloseButton={!isPending}
					onRequestClose={closeModal}
				>
					{getModalContent()}
				</Modal>
			)}
		</PaymentStatusModal>
	);
};

export default PaymentFailureModal;
