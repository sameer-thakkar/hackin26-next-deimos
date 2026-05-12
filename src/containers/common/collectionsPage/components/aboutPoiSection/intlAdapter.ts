import type { TAboutPoiSectionStrings } from '@headout/espeon/components/PoiComponents/AboutPoiSection';

import type { TIntlAdapter } from 'I18n/types';

export const getAboutPoiSectionHeading = (
	intl: TIntlAdapter,
	poiName?: string,
) => {
	if (!poiName) {
		return undefined;
	}

	return intl.formatMessage('ABOUT_POI_NAME', poiName);
};

export const getAboutPoiSectionStrings = (
	intl: TIntlAdapter,
): TAboutPoiSectionStrings => ({
	greatForTitle: intl.t('GREAT_FOR'),
	quickInfo: {
		address: intl.t('ADDRESS'),
		alsoKnownAs: intl.t('ALSO_KNOWN_AS'),
		yearOpened: intl.t('YEAR_OPENED'),
		foundedBy: intl.t('FOUNDED_BY'),
		visitorsPerYear: intl.t('VISITORS_PER_YEAR'),
		standardWaitTime: intl.t('EXPECTED_WAIT_TIME_STANDARD'),
		unescoStatus: intl.t('UNESCO_STATUS'),
		architectureStyle: intl.t('ARCHITECTURE_STYLE'),
	},
	peakOffPeakWaitTime: intl.t('PEAK_OFF_PEAK_WAIT_TIME'),
	formatString: intl.formatString,
});
