import type { TSupportedLanguageCode } from '@headout/espeon/constants/localisation';

import { resolveLang } from 'Utils/localizationUtils';
import type { TIntlAdapter } from 'I18n/types';

import type { TCtaCopyConfig } from 'Constants/ctaCopyExperiment';
import { CTA_COPY_VARIANTS, type TCtaCopyVariant } from 'Constants/experiments';

/**
 * Returns the correct copy for a Statsig CTA bucket + locale (zapdos-aligned API).
 * - Control or missing bucket → control copy
 * - Treatment_A → treatment A copy
 * - Treatment_B → treatment B when configured for this locale, else control
 */
export function resolveCtaCopy(params: {
	locale: TSupportedLanguageCode;
	bucket: TCtaCopyVariant | null | undefined;
	ctaConfig: TCtaCopyConfig;
	intl: TIntlAdapter;
}): string {
	const { locale, bucket, ctaConfig, intl } = params;

	const normalizedLocale = resolveLang(locale);

	const isLocaleSupported =
		ctaConfig.supportedLocales.includes(normalizedLocale);

	const hasTreatmentB = ctaConfig.hasTreatmentB[normalizedLocale] ?? false;

	const {
		control: controlKey,
		treatmentA: aKey,
		treatmentB: bKey,
	} = ctaConfig.copyKeys;
	const control = intl.t(controlKey);
	const treatmentA = intl.t(aKey);
	const treatmentB = intl.t(bKey);

	if (!isLocaleSupported) {
		return control;
	}

	if (bucket === CTA_COPY_VARIANTS.TREATMENT_A) {
		return treatmentA;
	}

	if (bucket === CTA_COPY_VARIANTS.TREATMENT_B) {
		return hasTreatmentB ? treatmentB : control;
	}

	return control;
}
