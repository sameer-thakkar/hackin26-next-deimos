import type {
	TCtaCopyConfig,
	TCtaCopyCtaType,
	TCtaSupportedLocale,
} from 'src/types/ctaCopyExperiment';

export type { TCtaCopyConfig, TCtaCopyCtaType };

export const CTA_SUPPORTED_LOCALES = ['fr', 'de', 'it', 'nl'] as const;

const CHECK_AVAILABILITY_HAS_TREATMENT_B: Partial<
	Record<TCtaSupportedLocale, boolean>
> = {
	de: false,
	it: false,
	nl: false,
	fr: true,
};

export const CHECK_AVAILABILITY_CTA: TCtaCopyConfig<TCtaSupportedLocale> = {
	ctaType: 'CHECK_AVAILABILITY',
	supportedLocales: CTA_SUPPORTED_LOCALES,
	hasTreatmentB: { ...CHECK_AVAILABILITY_HAS_TREATMENT_B },
	copyKeys: {
		control: 'CBB_CHECK_AVAIL',
		treatmentA: 'CBB_CHECK_AVAIL_EXP_A',
		treatmentB: 'CBB_CHECK_AVAIL_EXP_B',
	},
};
