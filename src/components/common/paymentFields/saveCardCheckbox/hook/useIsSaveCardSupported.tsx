import { useCallback } from 'react';
import { useSelector } from 'react-redux';

import type { TSupportedPaymentMethods } from 'Utils/mappedProps';
import { getSupportedPaymentMethods } from 'Utils/stateUtils';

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

	return useCallback(() => {
		if (!supportedPaymentMethods || !brand) return false;
		const cardPaymentMethod = supportedPaymentMethods.find(
			method => method.paymentMethod === PAYMENT_METHOD.CARD,
		);

		if (!brand) return false;

		if (!cardPaymentMethod) return false;

		if (!cardPaymentMethod.metadata) return false;

		if (cardPaymentMethod.metadata.saveCardEnabled !== true) return false;

		if (!cardPaymentMethod.metadata.saveCardSupportedNetworks) return false;

		const supportedNetworks =
			cardPaymentMethod.metadata.saveCardSupportedNetworks;

		return supportedNetworks.includes(brand.toLowerCase());
	}, [brand, supportedPaymentMethods])();
};

/**
 * Hook that checks if a specific card brand is in the supported networks list
 * @param brand - The card brand to check (e.g., 'visa', 'mastercard')
 * @returns Boolean indicating if the brand is in the supported networks
 */
export const useIsCardBrandInSupportedNetworks = (
	brand: string = '',
): boolean => {
	const cardPaymentMethod = useCardPaymentMethod();

	return useCallback(() => {
		if (!cardPaymentMethod?.metadata?.saveCardSupportedNetworks || !brand)
			return false;

		const supportedNetworks =
			cardPaymentMethod.metadata.saveCardSupportedNetworks;
		return supportedNetworks.includes(brand.toLowerCase());
	}, [brand, cardPaymentMethod])();
};
