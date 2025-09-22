import { useTrackErrorEvent } from 'Containers/common/fields/useTrackErrorEvent';

type TCardPaymentFieldErrorTrackingProps = {
	cardNumberFieldError: string | null;
	expiryFieldError: string | null;
	cvvFieldError: string | null;
	cardHolderNameError: string | null;
	cardHolderName: string;
};

export const useCardPaymentFieldErrorTracking = ({
	cardNumberFieldError,
	expiryFieldError,
	cvvFieldError,
	cardHolderNameError,
	cardHolderName,
}: TCardPaymentFieldErrorTrackingProps) => {
	// Error tracking for encrypted fields (no value tracking)
	useTrackErrorEvent({
		error: cardNumberFieldError,
		title: 'Card Number',
	});

	useTrackErrorEvent({
		error: expiryFieldError,
		title: 'Expiry Date',
	});

	useTrackErrorEvent({
		error: cvvFieldError,
		title: 'CVV',
	});

	// Error tracking for card holder name (with value tracking)
	useTrackErrorEvent({
		error: cardHolderNameError,
		title: 'Card Holder Name',
		value: cardHolderName,
	});
};
