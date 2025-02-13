import { formatPrice } from 'Utils/gen';
import { getRandomImage } from 'Utils/reviewUtils';

export const getFormattedPrice = (
	startingPrice: Record<string, any>,
	currenciesMap: Record<string, any>,
) => {
	if (!startingPrice) return '';

	const { listingPrice, currency } = startingPrice;
	const currencyObj = currenciesMap?.[currency];
	return formatPrice(listingPrice, currencyObj);
};

export const getCollectionImages = (displayName: string) => ({
	firstUserImage: getRandomImage(displayName),
	secondUserImage: getRandomImage(displayName + '2'),
});
