import type { CTA_SUPPORTED_LOCALES } from 'Constants/ctaCopyExperiment';
import type { Strings } from 'Constants/strings';

export type TCtaCopyCtaType = 'CHECK_AVAILABILITY';

export type TCtaCopyConfig<Locale extends string = string> = {
	ctaType: TCtaCopyCtaType;
	supportedLocales: readonly Locale[];
	hasTreatmentB: Partial<Record<Locale, boolean>>;
	copyKeys: {
		control: keyof Strings;
		treatmentA: keyof Strings;
		treatmentB: keyof Strings;
	};
};

export type TCtaSupportedLocale = (typeof CTA_SUPPORTED_LOCALES)[number];
