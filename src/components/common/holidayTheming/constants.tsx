import { MARKET_WISE_COUNTRIES } from 'Constants/constants';

import type { IHolidayIllustrationProps, IHolidayProps } from './interface';

export const HOLIDAY_ILLUSTRATIONS: Record<
	string,
	IHolidayIllustrationProps | null
> = {
	HALLOWEEN: {
		desktop: {
			illustrationType: 'animation',
			assetUrl:
				'https://cdn-imgix-open.headout.com/holiday-theming/exp-gallery/Halloween-web-2025.riv',
			artboard: 'HO dWeb',
			anchor: 'bottom',
		},
		mobile: {
			illustrationType: 'animation',
			assetUrl:
				'https://cdn-imgix-open.headout.com/holiday-theming/exp-gallery/Halloween-web-2025.riv',
			artboard: 'mWeb',
			anchor: 'bottom',
		},
	},
};

export const HOLIDAY_CONFIG_LIST: Record<string, IHolidayProps> = {
	HALLOWEEN: {
		illustration: HOLIDAY_ILLUSTRATIONS.HALLOWEEN,
		startDate: '2025-10-28',
		endDate: '2025-11-01',
		includedCountries: [
			...MARKET_WISE_COUNTRIES.AMERICA,
			...MARKET_WISE_COUNTRIES.APAC,
			...MARKET_WISE_COUNTRIES.EUROPE,
			...MARKET_WISE_COUNTRIES.MENA,
			...MARKET_WISE_COUNTRIES.OCEANIA,
		],
	},
};
