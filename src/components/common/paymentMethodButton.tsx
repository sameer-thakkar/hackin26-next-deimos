import { Button } from '@headout/eevee';

import ApplePayButton from 'Components/common/applePayButton';
import GooglePayButton from 'Components/common/googlePayButton';
import RenderOneOf from 'Components/common/renderOneOf';

import { useGetButtonState } from 'Hooks/useGetCheckoutButtonState';

import PayPalButton from './payPal/payPalButton';
import { PayPalPayLaterButton } from './payPal/payPalPayLaterButton';

interface PaymentMethodButtonProps {
	lang?: string;
	onClick: () => void;
	paypalSDKOnClick: (...arg: any) => Promise<any> | undefined;
	getBookingRequest: () => any;
	onPaymentCapture: () => void;
	validateRequest: () => { isValid: boolean; error: any } | undefined;
	callToAction: string;
	dataQaMarker?: string;
	isApplePaySelected: boolean;
	isPayPalSelected: boolean;
	isPayPalPayLaterSelected: boolean;
	isGooglePaySelected: boolean;
	disableButton?: boolean;
	dataQaId?: string;
	shouldRedirectToRetryPage?: boolean;
	resetBookingResponseOnError?: boolean;
}

export const PaymentMethodButton = ({
	lang,
	onClick,
	paypalSDKOnClick,
	getBookingRequest,
	onPaymentCapture,
	validateRequest,
	callToAction,
	dataQaMarker = '',
	isApplePaySelected,
	isPayPalSelected,
	isPayPalPayLaterSelected,
	isGooglePaySelected,
	dataQaId,
	shouldRedirectToRetryPage,
	resetBookingResponseOnError,
}: PaymentMethodButtonProps) => {
	const { isButtonDisabled, isButtonLoading } = useGetButtonState();

	return (
		<RenderOneOf
			positionalConditions={[
				isApplePaySelected,
				isPayPalSelected,
				isPayPalPayLaterSelected,
				isGooglePaySelected,
				true,
			]}
		>
			<ApplePayButton
				disabled={isButtonLoading}
				lang={lang}
				onClick={onClick}
			/>
			<PayPalButton
				paypalSDKOnClick={paypalSDKOnClick}
				validateRequest={validateRequest}
				getBookingRequest={getBookingRequest}
				onPaymentCapture={onPaymentCapture}
				shouldRedirectToRetryPage={shouldRedirectToRetryPage}
				resetBookingResponseOnError={resetBookingResponseOnError}
			/>
			<PayPalPayLaterButton
				paypalSDKOnClick={paypalSDKOnClick}
				validateRequest={validateRequest}
				getBookingRequest={getBookingRequest}
				onPaymentCapture={onPaymentCapture}
				resetBookingResponseOnError={resetBookingResponseOnError}
			/>
			<GooglePayButton
				disabled={isButtonLoading}
				onClick={onClick}
				lang={lang}
			/>
			<Button
				as={'button'}
				primaryText={callToAction}
				onClick={onClick}
				state={
					isButtonLoading
						? 'loading'
						: isButtonDisabled
						? 'disabled'
						: 'default'
				}
				data-qa-id={dataQaId}
				data-qa-marker={dataQaMarker}
			/>
		</RenderOneOf>
	);
};
