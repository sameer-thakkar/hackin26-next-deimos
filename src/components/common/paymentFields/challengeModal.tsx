import { useEffect, useRef, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import AdyenCheckout from '@adyen/adyen-web';
// eslint-disable-next-line import/no-unresolved
import type UIElement from '@adyen/adyen-web/dist/types/components/UIElement';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import { InlineLoader } from 'Components/common/inlineLoader';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { trackEvent } from 'Utils/analytics';
import { sendException } from 'Utils/coralogix/log';
import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { getAdyenEnv, handleBookingErrorState } from 'Utils/paymentUtils';
import { getBooking } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { madeBooking } from 'Actions/booking';

import { ADYEN, BOOKING_STATUS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import Conditional from '../conditional';
import {
	DrawerWrapper,
	LoaderContainer,
	ModalHeader,
	ModalWrapper,
} from '../externalLinkPopup/styles';
import Modal from '../modal';
import { failureMessage } from '../payPal/payPalButton';

const CustomModalWrapper = styled(ModalWrapper)`
	.core-modal-content {
		width: 28.375rem;
		height: 32.25rem;
		justify-content: space-between;
		gap: 16px;
		padding-bottom: 1.5rem;
		min-height: revert;
	}

	.challenge-payment {
		display: flex;
		flex: 1;
		overflow: auto;
	}

	iframe {
		width: revert-layer !important;
		height: revert-layer !important;
	}
`;

const SlideUpWrapper = styled(DrawerWrapper)`
	.slideup-popup-content-wrapper {
		overflow: hidden !important;
		border-top-left-radius: revert;
		border-top-right-radius: revert;

		.slideup-popup-slide-body {
			height: 100%;
			gap: 16px;

			.challenge-payment {
				overflow: auto;
				padding: 0 1rem;
				height: 100%;

				& > div:first-child {
					height: inherit;
				}
			}

			iframe {
				height: 100%;
			}
		}
	}
`;

const CustomModalHeader = styled(ModalHeader)<{ $isMobile?: boolean }>`
	justify-content: space-between;
	border-bottom: 1px solid ${colors.GREY_DS.G6};
	height: revert;
	padding: ${({ $isMobile }) => ($isMobile ? '1rem' : '1rem 1.5rem')};
`;

export const ChallengeModal = ({
	id,
	publicKey,
	lang,
	isMobile,
	onClose,
	getBookingRequest,
	onPaymentCapture,
	shouldRedirectToRetryPage = true,
	resetBookingResponseOnError = true,
}: {
	id: string;
	lang?: string;
	publicKey: string;
	isMobile?: boolean;
	onClose: () => void;
	getBookingRequest: () => any;
	onPaymentCapture: () => void;
	shouldRedirectToRetryPage?: boolean;
	resetBookingResponseOnError?: boolean;
}) => {
	const dispatch = useDispatch();
	const { booking, hostName } = useSelector((state: RootStateOrAny) => ({
		booking: getBooking(state, id),
		hostName: getApiCDNBaseUrl({ state }),
	}));
	const [showLoader, setShowLoader] = useState(true);
	const wrapperRef = useRef(null);
	const adyenInstanceRef = useRef<UIElement<any> | null>(null);

	const onError = (err?: any, shouldInvokeFailItinerary = true) => {
		const bookingRequest = getBookingRequest();
		const bookingResponse = bookingRequest?.booking?.bookingResponse;
		const hasErrorBeenHandled =
			bookingResponse?.status === BOOKING_STATUS.ERROR;
		const secureId = bookingResponse?.secureId;

		if (!hasErrorBeenHandled) {
			if (err) {
				sendException({
					title: 'adyen-challenge-modal-exception',
					metaData: {
						id,
						error: err,
					},
				});
			}

			handleBookingErrorState({
				dispatch,
				bookingResponse,
				bookingRequest,
				hostName,
				err: {
					...failureMessage,
					metadata: shouldRedirectToRetryPage
						? {
								redirectFlowType: BOOKING_STATUS.RETRY,
								publicItineraryId: secureId,
						  }
						: err?.metadata,
				},
				customAction: () => {
					adyenInstanceRef.current?.unmount();
					onClose();
				},
				shouldInvokeFailItinerary,
				resetBookingResponse: resetBookingResponseOnError,
			});
		}
	};

	const onActionHandled = ({
		actionDescription,
	}: {
		actionDescription: string;
	}) => {
		if (actionDescription === 'challenge-iframe-loaded') {
			setShowLoader(false);
		}
	};

	const responseErrorHandler = (
		err: any,
		shouldInvokeFailItinerary = true,
	) => {
		trackEvent({
			eventName: '3DS Authentication Failed',
			'Is 3DS Flow Native': true,
			'Directory Response': 'Challenge',
		});

		onError(err, shouldInvokeFailItinerary);
	};

	const onAdditionalDetails = async (state: any) => {
		try {
			setShowLoader(true);
			const bookingRequest = getBookingRequest();
			const bookingResponse = bookingRequest?.booking?.bookingResponse;
			const secureId = bookingResponse?.secureId;
			const threeDSResult = state?.data?.details?.threeDSResult;

			// Verify inline
			const baseOptions = getPostRequest({
				nativeThreeDsRedirectResult: threeDSResult,
			});

			const response = await fetch(
				`${hostName}/api/v1/itineraries/${secureId}/verify-payment`,
				baseOptions,
			);

			const responseStatus = await response.json();
			setShowLoader(false);

			if (responseStatus) {
				trackEvent({
					eventName: '3DS Authentication Successful',
					'Is 3DS Flow Native': true,
					'Directory Response': 'Challenge',
				});

				dispatch(
					madeBooking({
						id: bookingRequest.id,
						status: BOOKING_STATUS.SUCCESSFUL,
					}),
				);

				onPaymentCapture();
			} else {
				responseErrorHandler(
					'Payment verification failed from WS',
					false,
				);
			}
		} catch (err: any) {
			responseErrorHandler(err);
		}
	};

	useEffect(() => {
		(async () => {
			const locale = (ADYEN.SUPPORTED_LOCALES[lang as keyof Object] ||
				ADYEN.SUPPORTED_LOCALES['en']) as unknown as string;
			const actionData =
				booking?.bookingResponse?.chargeAction?.actionData;

			if (actionData && wrapperRef.current) {
				adyenInstanceRef.current = null;
				const configuration = {
					locale,
					environment: getAdyenEnv(),
					clientKey: publicKey,
					onError,
					onActionHandled,
					onAdditionalDetails,
				};
				const threeDSConfiguration = {
					challengeWindowSize: isMobile ? '05' : '02',
				};

				const checkout = await AdyenCheckout(configuration);
				adyenInstanceRef.current = checkout.createFromAction(
					actionData,
					threeDSConfiguration,
				);

				adyenInstanceRef.current?.mount(wrapperRef.current);

				trackEvent({
					eventName: '3DS Popup Viewed',
					'Is 3DS Flow Native': true,
					'Directory Response': 'Challenge',
				});
			} else {
				onError();
			}
		})();
	}, []);

	const header = (
		<CustomModalHeader $isMobile={isMobile}>
			<span className='modal-header'>
				{strings.CHALLENGE_MODAL_HEADER}
			</span>
			<button
				onClick={() => {
					trackEvent({
						eventName: '3DS Popup Dismissed',
						Position: 'Cross CTA',
						'Is 3DS Flow Native': true,
						'Directory Response': 'Challenge',
					});
					onError();
				}}
			>
				<CloseIcon />
			</button>
		</CustomModalHeader>
	);

	const loader = (
		<LoaderContainer>
			<InlineLoader />
		</LoaderContainer>
	);

	const el = (
		<>
			{header}
			<Conditional if={showLoader}>{loader}</Conditional>
			<div className='challenge-payment' ref={wrapperRef} />
		</>
	);

	if (isMobile) {
		return (
			<SlideUpWrapper>
				<SlideUpPopup
					visible={true}
					showCloseButton={false}
					showHeading={false}
					popupHeight='100%'
				>
					{el}
				</SlideUpPopup>
			</SlideUpWrapper>
		);
	}

	return (
		<CustomModalWrapper>
			<Modal open={true}>{el}</Modal>
		</CustomModalWrapper>
	);
};
