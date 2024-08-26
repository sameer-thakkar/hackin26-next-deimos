import { useEffect, useState } from 'react';

const LOADING_CTA_TIMEOUT_DURATION = 1200;

export const useSelectionLoading = (
	isProductFetching: boolean,
	isPriceFetching: boolean,
	productDetails: any,
	pricingDetails: any,
) => {
	const [isSelectionLoading, setIsSelectionLoading] =
		useState<boolean>(false);

	useEffect(() => {
		let timeout: NodeJS.Timeout | null = null;
		if (
			(isProductFetching || isPriceFetching) &&
			!(productDetails || pricingDetails)
		) {
			setIsSelectionLoading(true);
		} else {
			timeout = setTimeout(() => {
				setIsSelectionLoading(false);
			}, LOADING_CTA_TIMEOUT_DURATION);
		}

		return () => {
			if (timeout) {
				clearTimeout(timeout);
			}
		};
	}, [isPriceFetching, isProductFetching, pricingDetails, productDetails]);

	return { isSelectionLoading };
};
