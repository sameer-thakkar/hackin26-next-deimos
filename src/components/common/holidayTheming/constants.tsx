import { MARKET_WISE_COUNTRIES } from 'Constants/constants';

import type { IHolidayIllustrationProps, IHolidayProps } from './interface';

export const HOLIDAY_ILLUSTRATIONS: Record<
	string,
	IHolidayIllustrationProps | null
> = {
	EASTER: {
		desktop: {
			illustrationType: 'animation',
			assetUrl:
				'https://cdn-imgix-open.headout.com/holiday-theming/exp-gallery/desktop-easter.riv',
			anchor: 'bottom',
		},
		mobile: {
			illustrationType: 'animation',
			assetUrl:
				'https://cdn-imgix-open.headout.com/holiday-theming/exp-gallery/mweb-easter-ho.riv',
			anchor: 'bottom',
		},
	},
};

export const HOLIDAY_CONFIG_LIST: Record<string, IHolidayProps> = {
	EASTER: {
		illustration: HOLIDAY_ILLUSTRATIONS.EASTER,
		startDate: '2025-04-13',
		endDate: '2025-04-21',
		includedCountries: [
			...MARKET_WISE_COUNTRIES.APAC,
			...MARKET_WISE_COUNTRIES.EUROPE,
			...MARKET_WISE_COUNTRIES.AMERICA,
			...MARKET_WISE_COUNTRIES.OCEANIA,
		],
	},
};
