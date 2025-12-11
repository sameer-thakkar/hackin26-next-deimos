const DEX_VARIANT_ID = ['78365', '84177'];
const DEX_TOUR_ID = ['76077', '81410'];

const DEX_TGIDS = ['3291', '2998'];

/**
 * Check if the variant is a DEX variant
 * @param variantId variant id
 * @param tourId tour id
 * @returns boolean if the variant is a DEX variant
 */
export const checkIsDexVariant = (
	variantId: string | number,
	tourId: string | number,
) => {
	return (
		DEX_VARIANT_ID.includes(String(variantId)) &&
		DEX_TOUR_ID.includes(String(tourId))
	);
};

/**
 * Check if the tgid is a DEX tgid
 * @param tgid tour group id of the experience
 * @returns boolean if the tgid is a DEX tgid
 */
export const checkIsDexTGID = (tgid: string | number) => {
	return DEX_TGIDS.includes(String(tgid));
};
