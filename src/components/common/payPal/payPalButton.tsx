import { useEffect, useMemo } from 'react';

import { css } from '@headout/pixie/css';

import { usePayPalFunctions } from 'Hooks/payment/usePayPalFunctions';
import { useAppSelector } from 'Hooks/useAppSelector';
import { embedPaypalSDKScript } from 'Utils/paymentUtils';
import { getSupportedPaymentMethods } from 'Utils/stateUtils';

import { PAYMENT_METHOD, PAYPAL_SDK } from 'Constants/constants';

type PaypalButtonPropsType = {
	paypalSDKOnClick: (...arg: any) => Promise<any> | undefined;
	validateRequest: () => { isValid: boolean; error: any } | undefined;
	getBookingRequest: () => any;
	onPaymentCapture: () => void;
	shouldRedirectToRetryPage?: boolean;
	resetBookingResponseOnError?: boolean;
};

const PayPalButton = ({
	paypalSDKOnClick,
	validateRequest,
	getBookingRequest,
	onPaymentCapture,
	shouldRedirectToRetryPage,
	resetBookingResponseOnError,
}: PaypalButtonPropsType) => {
	const supportedPaymentMethods = useAppSelector(getSupportedPaymentMethods);

	const { createOrder, onApprove, onCancel, onError, onClick } =
		usePayPalFunctions({
			paypalSDKOnClick,
			validateRequest,
			getBookingRequest,
			onPaymentCapture,
			buttonType: 'paypal',
			shouldRedirectToRetryPage,
			resetBookingResponseOnError,
		});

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

	const initialisePaypalButton = () => {
		window.paypal
			?.Buttons({
				style: {
					label: 'pay',
					borderRadius: 12,
					disableMaxWidth: true,
					height: 48,
					color: 'gold',
				},
				fundingSource: window.paypal.FUNDING.PAYPAL,
				createOrder,
				onApprove,
				onCancel,
				onError,
				onClick,
			})
			.render(`#${paypalContainerId}`);
	};

	useEffect(() => {
		if (document.getElementById(PAYPAL_SDK)) {
			initialisePaypalButton();
		} else if (paypalConfig) {
			embedPaypalSDKScript({
				paypalConfig,
				callback: initialisePaypalButton,
			});
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps -- onlyOnMount
	}, []);

	return (
		<div
			className={css({
				width: '100%',
			})}
			id={paypalContainerId}
		/>
	);
};

export default PayPalButton;
