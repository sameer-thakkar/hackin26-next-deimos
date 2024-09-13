import { useEffect, useMemo, useRef } from 'react';
import { RootStateOrAny, useDispatch, useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { embedPaypalSDKScript } from 'Utils/paymentUtils';
import { getSupportedPaymentMethods } from 'Utils/stateUtils';
import { getApiBaseUrl, getApiCDNBaseUrl } from 'Utils/urlUtils';

import { handleBookingError } from 'Thunks/booking';
import {
	madeBooking,
	setBookingId,
	setBookingResponseData,
} from 'Actions/booking';

import {
	BOOKING_STATUS,
	LIVE_PRICING,
	PAYMENT_METHOD,
	PAYMENT_POLLING_STATE,
	PAYPAL_SDK,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import Conditional from './conditional';

const Button = styled.button`
	width: 100%;
	.paypal-button.paypal-button-color-gold {
		min-height: 2.8125rem;
		background: #ffc439;
		color: #111;
		position: relative;
		width: 100%;
		box-sizing: border-box;
		border: none;
		vertical-align: top;
		cursor: pointer;
		outline: none;
		overflow: hidden;
		border-radius: 4px;
		display: flex;
		justify-content: center;
	}
	.paypal-button-label-container {
		display: flex;
		flex-direction: row;
		justify-content: space-evenly;
		align-items: center;
		width: 40%;
		padding: 0.3125rem 0.625rem;
	}
	img {
		height: 65%;
	}
	.paypal-button-text {
		color: #2c2e2f;
		display: inline-block;
		white-space: pre;
		font-size: 1.0625rem;
		line-height: 1.875rem;
		margin-top: -2px;
		margin-right: 0.3125rem;
		font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
	}
	.paypal-button-text.right {
		margin-left: 0.3125rem;
	}
	@media (max-width: 768px) {
		.tagline {
			font-size: 0.625rem;
			line-height: 0.75rem;
		}
		.paypal-button.paypal-button-color-gold {
			min-height: 3.125rem;
		}
	}
	.paypal-button-text.tagline {
		font-size: 0.875rem;
		line-height: 1.75rem;
	}
`;

const Container = styled.div`
	width: 100%;
`;

type PaypalButtonPropsType = {
	lang?: string;
	onClick: (...arg: any) => any;
	paypalSDKOnClick: (...arg: any) => Promise<any> | undefined;
	validateRequest: () =>
		| {
				isValid: boolean;
				error: any;
		  }
		| undefined;
	getBookingRequest: () => any;
	onPaymentCapture: () => void;
};

const failureMessage = {
	message: strings.FAILED_PAYMENT_RETRY,
	code: 8000,
};

const PayPalButton = ({
	lang = 'en',
	onClick,
	paypalSDKOnClick,
	validateRequest,
	getBookingRequest,
	onPaymentCapture,
}: PaypalButtonPropsType) => {
	const dispatch = useDispatch();
	const shouldInvokeErrorFlow = useRef<boolean>(true);
	const pollingCountRef = useRef<number>(0);
	const pollingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const supportedPaymentMethods = useSelector(getSupportedPaymentMethods);
	const hostName = useSelector((state: RootStateOrAny) =>
		getApiCDNBaseUrl({ state }),
	);

	const paypalConfig = useMemo(
		() =>
			supportedPaymentMethods?.filter(
				({ paymentMethod }: any) =>
					paymentMethod === PAYMENT_METHOD.PAYPAL,
			)?.[0],
		[supportedPaymentMethods],
	);
	const paypalContainerId = useMemo(
		() => `paypal-button-container-${Date.now()}`,
		[],
	);

	const shouldRenderPaypalViaSDK = !!paypalConfig?.metadata;

	const onFail = async (err: Record<string, string | number>) => {
		const bookingRequest = getBookingRequest();
		const bookingResponse = bookingRequest?.booking?.bookingResponse;
		const hasErrorBeenHandled =
			bookingResponse?.status === BOOKING_STATUS.ERROR;

		if (!hasErrorBeenHandled && shouldInvokeErrorFlow.current) {
			try {
				const secureId = bookingResponse?.secureId;
				const requestData = getPostRequest();
				const failItineraryEndpoint = `${hostName}/api/v1/itineraries/${secureId}/fail-itinerary`;

				await fetch(failItineraryEndpoint, { ...requestData });
			} finally {
				dispatch(
					setBookingId({
						id: bookingRequest.id,
						json: bookingResponse,
						resetBookingId: true,
					}),
				);
				dispatch(
					setBookingResponseData({
						id: bookingRequest.id,
						resetBookingResponse: true,
					}),
				);
				dispatch(handleBookingError({ err, bookingRequest }));
			}
		}
	};

	const onSuccess = (bookingRequest: any) => {
		dispatch(
			madeBooking({
				id: bookingRequest.id,
				status: BOOKING_STATUS.SUCCESSFUL,
			}),
		);
		onPaymentCapture();
	};

	const clearTimer = () => {
		if (pollingTimerRef.current) {
			clearTimeout(pollingTimerRef.current);
		}
	};

	const validatePaymentStatus = async () => {
		try {
			clearTimer();
			if (pollingCountRef.current < 10) {
				pollingCountRef.current++;
				const bookingRequest = getBookingRequest();
				const bookingResponse =
					bookingRequest?.booking?.bookingResponse;
				const secureId = bookingResponse?.secureId;

				const response = await fetch(
					`${getApiBaseUrl()}/api/v1/itineraries/payment-status?secureId=${secureId}`,
				);
				const { pollingState, data } = await response.json();

				if (pollingState === PAYMENT_POLLING_STATE.STOP) {
					if (data.paymentSuccessful) {
						return onSuccess(bookingRequest);
					}

					return onFail(failureMessage);
				}

				if (pollingState === PAYMENT_POLLING_STATE.CONTINUE) {
					pollingTimerRef.current = setTimeout(
						validatePaymentStatus,
						3000,
					);
				}
			} else {
				onFail(failureMessage);
			}
		} catch (e: any) {
			onFail(e);
		}
	};

	const onApprove = async () => {
		try {
			const bookingRequest = getBookingRequest();
			const bookingResponse = bookingRequest?.booking?.bookingResponse;
			const paymentContextId =
				bookingResponse?.chargeAction?.actionData?.payment_context_id;
			const secureId = bookingResponse?.secureId;

			await fetch(
				`${hostName}/api/v1/itineraries/${secureId}/verify-payment?redirectResult=${paymentContextId}`,
			);

			validatePaymentStatus();
		} catch (e: any) {
			onFail(e);
		}
	};

	const initialisePaypalButton = async () => {
		window.paypal
			?.Buttons({
				style: {
					label: 'pay',
					borderRadius: 8,
					disableMaxWidth: true,
					height: 48,
				},
				createOrder: async () => {
					try {
						const response = await paypalSDKOnClick();
						const bookingRequest = getBookingRequest();
						pollingCountRef.current = 0;

						if (response === LIVE_PRICING.PRICE_CHANGED) {
							shouldInvokeErrorFlow.current = false;
							dispatch(
								madeBooking({
									id: bookingRequest.id,
									status: '',
								}),
							);

							return null;
						}

						return response?.chargeAction?.actionData
							?.partner_order_id;
					} catch (err) {
						return null;
					}
				},
				onApprove,
				onCancel: () => onFail(failureMessage),
				onError: () => onFail(failureMessage),
				onClick: (
					_,
					actions: { resolve: () => void; reject: () => void },
				) => {
					const validatedData = validateRequest();
					shouldInvokeErrorFlow.current = true;

					if (validatedData?.isValid) {
						return actions.resolve();
					}

					return actions.reject();
				},
			})
			.render(`#${paypalContainerId}`);
	};

	useEffect(() => {
		if (shouldRenderPaypalViaSDK) {
			if (document.getElementById(PAYPAL_SDK)) {
				initialisePaypalButton();
			} else if (paypalConfig) {
				embedPaypalSDKScript({
					paypalConfig,
					callback: initialisePaypalButton,
				});
			}
		}

		return clearTimer;
		// eslint-disable-next-line react-hooks/exhaustive-deps -- onlyOnMount
	}, []);

	if (shouldRenderPaypalViaSDK) {
		return <Container id={paypalContainerId} />;
	}

	return (
		<Button onClick={onClick}>
			<div className='paypal-button paypal-button-shape-rect paypal-button-color-gold'>
				<div className='paypal-button-label-container'>
					<span className='paypal-button-text'>
						{lang === 'de'
							? strings.PAYPAL.PAY
							: strings.PAYPAL.PAY_WITH}
					</span>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						className='paypal-button-logo paypal-button-logo-paypal paypal-button-logo-gold'
						src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjMyIiB2aWV3Qm94PSIwIDAgMTAwIDMyIiB4bWxucz0iaHR0cDomI3gyRjsmI3gyRjt3d3cudzMub3JnJiN4MkY7MjAwMCYjeDJGO3N2ZyIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pbllNaW4gbWVldCI+PHBhdGggZmlsbD0iIzAwMzA4NyIgZD0iTSAxMiA0LjkxNyBMIDQuMiA0LjkxNyBDIDMuNyA0LjkxNyAzLjIgNS4zMTcgMy4xIDUuODE3IEwgMCAyNS44MTcgQyAtMC4xIDI2LjIxNyAwLjIgMjYuNTE3IDAuNiAyNi41MTcgTCA0LjMgMjYuNTE3IEMgNC44IDI2LjUxNyA1LjMgMjYuMTE3IDUuNCAyNS42MTcgTCA2LjIgMjAuMjE3IEMgNi4zIDE5LjcxNyA2LjcgMTkuMzE3IDcuMyAxOS4zMTcgTCA5LjggMTkuMzE3IEMgMTQuOSAxOS4zMTcgMTcuOSAxNi44MTcgMTguNyAxMS45MTcgQyAxOSA5LjgxNyAxOC43IDguMTE3IDE3LjcgNi45MTcgQyAxNi42IDUuNjE3IDE0LjYgNC45MTcgMTIgNC45MTcgWiBNIDEyLjkgMTIuMjE3IEMgMTIuNSAxNS4wMTcgMTAuMyAxNS4wMTcgOC4zIDE1LjAxNyBMIDcuMSAxNS4wMTcgTCA3LjkgOS44MTcgQyA3LjkgOS41MTcgOC4yIDkuMzE3IDguNSA5LjMxNyBMIDkgOS4zMTcgQyAxMC40IDkuMzE3IDExLjcgOS4zMTcgMTIuNCAxMC4xMTcgQyAxMi45IDEwLjUxNyAxMy4xIDExLjIxNyAxMi45IDEyLjIxNyBaIj48L3BhdGg+PHBhdGggZmlsbD0iIzAwMzA4NyIgZD0iTSAzNS4yIDEyLjExNyBMIDMxLjUgMTIuMTE3IEMgMzEuMiAxMi4xMTcgMzAuOSAxMi4zMTcgMzAuOSAxMi42MTcgTCAzMC43IDEzLjYxNyBMIDMwLjQgMTMuMjE3IEMgMjkuNiAxMi4wMTcgMjcuOCAxMS42MTcgMjYgMTEuNjE3IEMgMjEuOSAxMS42MTcgMTguNCAxNC43MTcgMTcuNyAxOS4xMTcgQyAxNy4zIDIxLjMxNyAxNy44IDIzLjQxNyAxOS4xIDI0LjgxNyBDIDIwLjIgMjYuMTE3IDIxLjkgMjYuNzE3IDIzLjggMjYuNzE3IEMgMjcuMSAyNi43MTcgMjkgMjQuNjE3IDI5IDI0LjYxNyBMIDI4LjggMjUuNjE3IEMgMjguNyAyNi4wMTcgMjkgMjYuNDE3IDI5LjQgMjYuNDE3IEwgMzIuOCAyNi40MTcgQyAzMy4zIDI2LjQxNyAzMy44IDI2LjAxNyAzMy45IDI1LjUxNyBMIDM1LjkgMTIuNzE3IEMgMzYgMTIuNTE3IDM1LjYgMTIuMTE3IDM1LjIgMTIuMTE3IFogTSAzMC4xIDE5LjMxNyBDIDI5LjcgMjEuNDE3IDI4LjEgMjIuOTE3IDI1LjkgMjIuOTE3IEMgMjQuOCAyMi45MTcgMjQgMjIuNjE3IDIzLjQgMjEuOTE3IEMgMjIuOCAyMS4yMTcgMjIuNiAyMC4zMTcgMjIuOCAxOS4zMTcgQyAyMy4xIDE3LjIxNyAyNC45IDE1LjcxNyAyNyAxNS43MTcgQyAyOC4xIDE1LjcxNyAyOC45IDE2LjExNyAyOS41IDE2LjcxNyBDIDMwIDE3LjQxNyAzMC4yIDE4LjMxNyAzMC4xIDE5LjMxNyBaIj48L3BhdGg+PHBhdGggZmlsbD0iIzAwMzA4NyIgZD0iTSA1NS4xIDEyLjExNyBMIDUxLjQgMTIuMTE3IEMgNTEgMTIuMTE3IDUwLjcgMTIuMzE3IDUwLjUgMTIuNjE3IEwgNDUuMyAyMC4yMTcgTCA0My4xIDEyLjkxNyBDIDQzIDEyLjQxNyA0Mi41IDEyLjExNyA0Mi4xIDEyLjExNyBMIDM4LjQgMTIuMTE3IEMgMzggMTIuMTE3IDM3LjYgMTIuNTE3IDM3LjggMTMuMDE3IEwgNDEuOSAyNS4xMTcgTCAzOCAzMC41MTcgQyAzNy43IDMwLjkxNyAzOCAzMS41MTcgMzguNSAzMS41MTcgTCA0Mi4yIDMxLjUxNyBDIDQyLjYgMzEuNTE3IDQyLjkgMzEuMzE3IDQzLjEgMzEuMDE3IEwgNTUuNiAxMy4wMTcgQyA1NS45IDEyLjcxNyA1NS42IDEyLjExNyA1NS4xIDEyLjExNyBaIj48L3BhdGg+PHBhdGggZmlsbD0iIzAwOWNkZSIgZD0iTSA2Ny41IDQuOTE3IEwgNTkuNyA0LjkxNyBDIDU5LjIgNC45MTcgNTguNyA1LjMxNyA1OC42IDUuODE3IEwgNTUuNSAyNS43MTcgQyA1NS40IDI2LjExNyA1NS43IDI2LjQxNyA1Ni4xIDI2LjQxNyBMIDYwLjEgMjYuNDE3IEMgNjAuNSAyNi40MTcgNjAuOCAyNi4xMTcgNjAuOCAyNS44MTcgTCA2MS43IDIwLjExNyBDIDYxLjggMTkuNjE3IDYyLjIgMTkuMjE3IDYyLjggMTkuMjE3IEwgNjUuMyAxOS4yMTcgQyA3MC40IDE5LjIxNyA3My40IDE2LjcxNyA3NC4yIDExLjgxNyBDIDc0LjUgOS43MTcgNzQuMiA4LjAxNyA3My4yIDYuODE3IEMgNzIgNS42MTcgNzAuMSA0LjkxNyA2Ny41IDQuOTE3IFogTSA2OC40IDEyLjIxNyBDIDY4IDE1LjAxNyA2NS44IDE1LjAxNyA2My44IDE1LjAxNyBMIDYyLjYgMTUuMDE3IEwgNjMuNCA5LjgxNyBDIDYzLjQgOS41MTcgNjMuNyA5LjMxNyA2NCA5LjMxNyBMIDY0LjUgOS4zMTcgQyA2NS45IDkuMzE3IDY3LjIgOS4zMTcgNjcuOSAxMC4xMTcgQyA2OC40IDEwLjUxNyA2OC41IDExLjIxNyA2OC40IDEyLjIxNyBaIj48L3BhdGg+PHBhdGggZmlsbD0iIzAwOWNkZSIgZD0iTSA5MC43IDEyLjExNyBMIDg3IDEyLjExNyBDIDg2LjcgMTIuMTE3IDg2LjQgMTIuMzE3IDg2LjQgMTIuNjE3IEwgODYuMiAxMy42MTcgTCA4NS45IDEzLjIxNyBDIDg1LjEgMTIuMDE3IDgzLjMgMTEuNjE3IDgxLjUgMTEuNjE3IEMgNzcuNCAxMS42MTcgNzMuOSAxNC43MTcgNzMuMiAxOS4xMTcgQyA3Mi44IDIxLjMxNyA3My4zIDIzLjQxNyA3NC42IDI0LjgxNyBDIDc1LjcgMjYuMTE3IDc3LjQgMjYuNzE3IDc5LjMgMjYuNzE3IEMgODIuNiAyNi43MTcgODQuNSAyNC42MTcgODQuNSAyNC42MTcgTCA4NC4zIDI1LjYxNyBDIDg0LjIgMjYuMDE3IDg0LjUgMjYuNDE3IDg0LjkgMjYuNDE3IEwgODguMyAyNi40MTcgQyA4OC44IDI2LjQxNyA4OS4zIDI2LjAxNyA4OS40IDI1LjUxNyBMIDkxLjQgMTIuNzE3IEMgOTEuNCAxMi41MTcgOTEuMSAxMi4xMTcgOTAuNyAxMi4xMTcgWiBNIDg1LjUgMTkuMzE3IEMgODUuMSAyMS40MTcgODMuNSAyMi45MTcgODEuMyAyMi45MTcgQyA4MC4yIDIyLjkxNyA3OS40IDIyLjYxNyA3OC44IDIxLjkxNyBDIDc4LjIgMjEuMjE3IDc4IDIwLjMxNyA3OC4yIDE5LjMxNyBDIDc4LjUgMTcuMjE3IDgwLjMgMTUuNzE3IDgyLjQgMTUuNzE3IEMgODMuNSAxNS43MTcgODQuMyAxNi4xMTcgODQuOSAxNi43MTcgQyA4NS41IDE3LjQxNyA4NS43IDE4LjMxNyA4NS41IDE5LjMxNyBaIj48L3BhdGg+PHBhdGggZmlsbD0iIzAwOWNkZSIgZD0iTSA5NS4xIDUuNDE3IEwgOTEuOSAyNS43MTcgQyA5MS44IDI2LjExNyA5Mi4xIDI2LjQxNyA5Mi41IDI2LjQxNyBMIDk1LjcgMjYuNDE3IEMgOTYuMiAyNi40MTcgOTYuNyAyNi4wMTcgOTYuOCAyNS41MTcgTCAxMDAgNS42MTcgQyAxMDAuMSA1LjIxNyA5OS44IDQuOTE3IDk5LjQgNC45MTcgTCA5NS44IDQuOTE3IEMgOTUuNCA0LjkxNyA5NS4yIDUuMTE3IDk1LjEgNS40MTcgWiI+PC9wYXRoPjwvc3ZnPg'
						alt='PayPal'
						aria-label='paypal'
					/>

					<Conditional if={lang === 'de'}>
						<span className='paypal-button-text right'>
							{strings.PAYPAL.WITH}
						</span>
					</Conditional>
				</div>
			</div>
		</Button>
	);
};

export default PayPalButton;
