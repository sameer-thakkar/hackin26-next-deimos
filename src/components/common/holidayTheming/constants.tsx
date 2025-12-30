import { MARKET_WISE_COUNTRIES } from 'Constants/constants';

import type { IHolidayIllustrationProps, IHolidayProps } from './interface';

export const HOLIDAY_ILLUSTRATIONS: Record<
	string,
	IHolidayIllustrationProps | null
> = {
	EOY: {
		desktop: {
			illustrationType: 'animation',
			assetUrl:
				'https://cdn-imgix-open.headout.com/holiday-theming/exp-gallery/winter-2026-dweb.riv',
			anchor: 'top',
		},
		mobile: {
			illustrationType: 'animation',
			assetUrl:
				'https://cdn-imgix-open.headout.com/holiday-theming/exp-gallery/winter-2026-mweb.riv',
			anchor: 'top',
		},
	},
};

export const HOLIDAY_CONFIG_LIST: Record<string, IHolidayProps> = {
	EOY: {
		illustration: HOLIDAY_ILLUSTRATIONS.EOY,
		startDate: '2025-12-28',
		endDate: '2026-01-04',
		includedCountries: [
			...MARKET_WISE_COUNTRIES.AMERICA,
			...MARKET_WISE_COUNTRIES.APAC,
			...MARKET_WISE_COUNTRIES.EUROPE,
			...MARKET_WISE_COUNTRIES.MENA,
		],
	},
};
