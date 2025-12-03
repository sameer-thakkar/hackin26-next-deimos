import productBoostersData from 'public/productBoostersData.json';
import {
	DEFAULT_LANG,
	MIN_BOOKINGS_FOR_PRODUCT_BOOSTERS,
} from 'src/constants/constants';
import { VARIANTS } from 'src/constants/experiments';
import { strings } from 'src/constants/strings';

import { formatBookingCount } from '@headout/espeon/utils/booking';

import type { TProductBoostersExperimentBucket } from './stateUtils';

type TProductBoostersDataSchema = {
	collections: Record<string, TCollectionData>;
};

type TCollectionData = {
	tgids: Record<string, TProductBookingStats>;
};

type TProductBookingStats = {
	lastMonthBookings: number;
	allTimeBookings: number;
};

type TProductBoosterResult = {
	hasBooster: boolean;
	l1BoosterLabel?: string;
	l2BoosterLabel?: string;
	boosterTimeframe?: string;
	boosterVolume?: string;
};

type TBoosterVariantType = 'monthly' | 'lifetime';
type TBoosterLabelType = 'l1' | 'l2';

/**
 * Fetches booking statistics for a specific product from the data store.
 * Returns undefined if product data doesn't exist or doesn't meet minimum threshold.
 *
 * @param collectionId - The collection ID containing the product
 * @param tgid - The product's tour group ID
 * @returns Booking statistics or undefined if insufficient data
 */
export const getProductBoosterData = (
	collectionId: number,
	tgid: number,
	variant: TProductBoostersExperimentBucket,
): TProductBookingStats | undefined => {
	const data = productBoostersData as TProductBoostersDataSchema;
	const collectionData = data?.collections?.[String(collectionId)];
	const productStats = collectionData?.tgids?.[String(tgid)];
	if (!productStats) {
		return undefined;
	}
	const currentVariant = getVariantType(variant);
	const { lastMonthBookings = 0, allTimeBookings = 0 } = productStats;

	let hasSufficientData = false;
	if (currentVariant === 'monthly') {
		hasSufficientData =
			lastMonthBookings >= MIN_BOOKINGS_FOR_PRODUCT_BOOSTERS;
	} else if (currentVariant === 'lifetime') {
		hasSufficientData =
			allTimeBookings >= MIN_BOOKINGS_FOR_PRODUCT_BOOSTERS;
	}

	return hasSufficientData ? productStats : undefined;
};

/**
 * Determines product booster presentation based on experiment variant and booking data.
 * Handles experiment logic, label generation, and analytics data preparation.
 *
 * @param variant - The experiment variant bucket the user is assigned to
 * @param lang - The current language code
 * @param bookingStats - The product's booking statistics (from getProductBoosterData)
 * @returns Presentation object with labels and analytics data, or undefined if not eligible
 */
const getProductBoosterPresentation = (
	variant: TProductBoostersExperimentBucket,
	lang: string,
	bookingStats: TProductBookingStats | undefined,
): TProductBoosterResult | undefined => {
	if (!variant || lang !== DEFAULT_LANG) {
		return undefined;
	} else if (variant === VARIANTS.CONTROL || !bookingStats) {
		return { hasBooster: false };
	}
	const variantType = getVariantType(variant);
	const bookingCount = selectBookingCount(bookingStats, variantType);
	const label = formatBoosterLabel(bookingCount, variantType);

	const labelType = getLabelType(variant);

	const boosterResult: TProductBoosterResult = {
		hasBooster: true,
		boosterTimeframe: variantType === 'monthly' ? 'Monthly' : 'Lifetime',
		boosterVolume: formatBookingCount(bookingCount),
		...(labelType === 'l1'
			? { l1BoosterLabel: label }
			: { l2BoosterLabel: label }),
	};

	return boosterResult;
};
/**
 * Convenience wrapper that combines data fetching and presentation logic.
 * Maintains backward compatibility with existing code.
 *
 * @param collectionId - The collection ID containing the product
 * @param tgid - The product's tour group ID
 * @param variant - The experiment variant bucket
 * @param lang - The current language code
 * @returns Presentation object or undefined
 */
export const getProductBoosters = (
	collectionId: number,
	tgid: number,
	variant: TProductBoostersExperimentBucket,
	lang: string,
): TProductBoosterResult | undefined => {
	const bookingStats = getProductBoosterData(collectionId, tgid, variant);
	return getProductBoosterPresentation(variant, lang, bookingStats);
};
const getVariantType = (
	variant: TProductBoostersExperimentBucket,
): TBoosterVariantType => {
	switch (variant) {
		case VARIANTS.L1_MONTHLY:
		case VARIANTS.L2_MONTHLY:
			return 'monthly';
		case VARIANTS.L1_LIFETIME:
		case VARIANTS.L2_LIFETIME:
		default:
			return 'lifetime';
	}
};
const getLabelType = (
	variant: TProductBoostersExperimentBucket,
): TBoosterLabelType => {
	switch (variant) {
		case VARIANTS.L1_MONTHLY:
		case VARIANTS.L1_LIFETIME:
			return 'l1';
		case VARIANTS.L2_MONTHLY:
		case VARIANTS.L2_LIFETIME:
		default:
			return 'l2';
	}
};
const selectBookingCount = (
	stats: TProductBookingStats,
	variantType: TBoosterVariantType,
): number => {
	return variantType === 'monthly'
		? stats.lastMonthBookings
		: stats.allTimeBookings;
};
const formatBoosterLabel = (
	bookingCount: number,
	variantType: TBoosterVariantType,
): string => {
	const formattedCount = formatBookingCount(bookingCount);
	const stringTemplate =
		variantType === 'monthly'
			? // localisation library misbehaves outside of react components so convert it to a hook if we add localization support
			  strings.PRODUCT_BOOSTERS.MONTHLY_BOOSTER
			: strings.PRODUCT_BOOSTERS.LIFETIME_BOOSTER;

	return strings.formatString(stringTemplate, formattedCount);
};

export const checkProductBoostersAvailability = (
	collectionId: number,
	tgidsList: number[],
	variant: TProductBoostersExperimentBucket,
) => {
	if (variant === VARIANTS.CONTROL) return false;

	return tgidsList.some(tgid => {
		const productBoostersData = getProductBoosterData(
			collectionId,
			tgid,
			variant,
		);
		return !!productBoostersData;
	});
};
