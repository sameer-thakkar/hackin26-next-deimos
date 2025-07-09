import { useCallback } from 'react';
import { useSelector } from 'react-redux';

import { mapBrandToBackendReceivedBrand } from 'Utils/cardUtils';
import { checkIfWhitelabelledHost } from 'Utils/hostUtils';
import type { TSupportedPaymentMethods } from 'Utils/mappedProps';
import { getHost, getSupportedPaymentMethods } from 'Utils/stateUtils';

import { PAYMENT_METHOD } from 'Constants/constants';

/**
 * Hook that returns the card payment method from supported payment methods
 * @returns The card payment method or undefined if not found
 */
export const useCardPaymentMethod = () => {
	const supportedPaymentMethods: TSupportedPaymentMethods = useSelector(
		state => getSupportedPaymentMethods(state),
	);

	return supportedPaymentMethods?.find(
		method => method.paymentMethod === PAYMENT_METHOD.CARD,
	);
};

/**
 * Hook that checks if saving cards is enabled globally
 * @returns Boolean indicating if card saving is enabled
 */
export const useIsSaveCardEnabled = (): boolean => {
	const cardPaymentMethod = useCardPaymentMethod();

	return useCallback(() => {
		if (!cardPaymentMethod) return false;
		if (!cardPaymentMethod.metadata) return false;
		return !!cardPaymentMethod.metadata.saveCardEnabled;
	}, [cardPaymentMethod])();
};

/**
 * Checks if saving a specific card brand is supported
 * @param brand - The card brand (e.g., 'visa', 'mastercard')
 */
export const useIsSaveCardSupportedForBrand = (brand: string = ''): boolean => {
	const supportedPaymentMethods: TSupportedPaymentMethods = useSelector(
		state => getSupportedPaymentMethods(state),
	);
	const host = useSelector(state => getHost(state));
	const mappedBrand = mapBrandToBackendReceivedBrand(brand);

	return useCallback(() => {
		if (!supportedPaymentMethods || !mappedBrand) return false;

		if (checkIfWhitelabelledHost(host)) return false;

		const cardPaymentMethod = supportedPaymentMethods.find(
			method => method.paymentMethod === PAYMENT_METHOD.CARD,
		);

		if (!cardPaymentMethod) return false;

		if (!cardPaymentMethod.metadata) return false;

		if (cardPaymentMethod.metadata.saveCardEnabled !== true) return false;

		if (!cardPaymentMethod.metadata.saveCardSupportedNetworks) return false;

		const supportedNetworks =
			cardPaymentMethod.metadata.saveCardSupportedNetworks;

		return supportedNetworks.includes(mappedBrand);
	}, [brand, supportedPaymentMethods])();
};
