import type { TSupportedLanguageCode } from '@headout/espeon/constants/localisation';

import type { TIntlAdapter } from 'I18n/types';

import type { TCtaCopyVariant } from 'Constants/experiments';

export type TCtaLabelParams = {
	intl: TIntlAdapter;
	isCtaExperimentPending: boolean;
	isOpenDated: boolean;
	hasComboVariants: boolean;
	isProductAvailable: boolean;
	isMultiVariantCombo: boolean;
	selectedVariantId?: string | number | null;
	resolvedCbbCheckAvail: string;
};

export type TBuildExpClickTrackingParams = {
	normalizedLang: string;
	ctaCopyBucket: TCtaCopyVariant | null | undefined;
	isExperimentCopy: boolean;
	primaryLabel: string;
};

export type TUseCtaExperimentParams = {
	lang: TSupportedLanguageCode;
	isBot?: boolean;
	isOpenDated: boolean;
	hasComboVariants: boolean;
	isProductAvailable: boolean;
	isMultiVariantCombo: boolean;
	selectedVariantId?: string | number | null;
};

export type TUseCtaExperimentResult = {
	normalizedLang: string;
	resolvedCbbCheckAvail: string;
	isCtaExperimentPending: boolean;
	isExperimentCopy: boolean;
	primaryLabel: string;
	ctaCopyBucket: TCtaCopyVariant | null | undefined;
};
