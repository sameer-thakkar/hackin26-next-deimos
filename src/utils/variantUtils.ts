import { getProductVariants, getSelectedVariantId } from 'Utils/stateUtils';

/**
 * Derives the effective variant id for API requests.
 * Precedence:
 * 1) caller provided variant id (suppliedVariantId)
 * 2) booking store's selectedVariantId
 * 3) if single-variant product, that lone variant id
 */
export const computeEffectiveVariantId = ({
	state,
	productId,
	suppliedVariantId,
}: {
	state: any;
	productId: string | number;
	suppliedVariantId?: string | number;
}): string | number | undefined => {
	let effectiveVariantId: string | number | undefined =
		suppliedVariantId ?? getSelectedVariantId(state, productId);

	if (!effectiveVariantId) {
		const variants = getProductVariants({ productId, state });
		if (Array.isArray(variants) && variants.length === 1) {
			effectiveVariantId = variants[0]?.id;
		}
	}
	return effectiveVariantId;
};
