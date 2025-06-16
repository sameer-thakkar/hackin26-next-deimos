import { Button } from '@headout/eevee';

import ApplePayButton from 'Components/common/applePayButton';
import GooglePayButton from 'Components/common/googlePayButton';
import PayPalButton from 'Components/common/payPalButton';
import RenderOneOf from 'Components/common/renderOneOf';

import { useGetButtonState } from 'Hooks/useGetCheckoutButtonState';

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
	isGooglePaySelected: boolean;
	disableButton?: boolean;
	dataQaId?: string;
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
	isGooglePaySelected,
	dataQaId,
}: PaymentMethodButtonProps) => {
	const { isButtonDisabled, isButtonLoading } = useGetButtonState();

	return (
		<RenderOneOf
			positionalConditions={[
				isApplePaySelected,
				isPayPalSelected,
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
				onClick={onClick}
				paypalSDKOnClick={paypalSDKOnClick}
				validateRequest={validateRequest}
				getBookingRequest={getBookingRequest}
				onPaymentCapture={onPaymentCapture}
				lang={lang}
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
