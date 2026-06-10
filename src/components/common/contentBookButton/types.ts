import type { TIntlAdapter } from 'I18n/types';

export type TCtaLabelParams = {
	intl: TIntlAdapter;
	isOpenDated: boolean;
	hasComboVariants: boolean;
	isProductAvailable: boolean;
	isMultiVariantCombo: boolean;
	selectedVariantId?: string | number | null;
};
