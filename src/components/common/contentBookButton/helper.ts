import type { TCtaLabelParams } from './types';

export function getPrimaryLabel(params: TCtaLabelParams): string {
	const {
		intl,
		isOpenDated,
		hasComboVariants,
		isProductAvailable,
		isMultiVariantCombo,
		selectedVariantId,
	} = params;

	switch (true) {
		case !isProductAvailable:
			return intl.t('CMN_UNAVAILABLE');
		case isOpenDated && !hasComboVariants:
			return intl.t('CBB_BOOK_NOW');
		case isMultiVariantCombo && !selectedVariantId:
			return intl.t('CBB_CHECK_AVAIL');
		default:
			return isMultiVariantCombo
				? intl.t('NEXT')
				: intl.t('CBB_CHECK_AVAIL');
	}
}
