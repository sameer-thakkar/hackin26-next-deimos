import type { TIntlMessageKey } from 'I18n/messageKeyTypes';

import type { CTA_SUPPORTED_LOCALES } from 'Constants/ctaCopyExperiment';

export type TCtaCopyCtaType = 'CHECK_AVAILABILITY';

export type TCtaCopyConfig<Locale extends string = string> = {
	ctaType: TCtaCopyCtaType;
	supportedLocales: readonly Locale[];
	hasTreatmentB: Partial<Record<Locale, boolean>>;
	copyKeys: {
		control: TIntlMessageKey;
		treatmentA: TIntlMessageKey;
		treatmentB: TIntlMessageKey;
	};
};

export type TCtaSupportedLocale = (typeof CTA_SUPPORTED_LOCALES)[number];
