import type { IHolidayIllustrationProps, IHolidayProps } from './interface';

export const HOLIDAY_ILLUSTRATIONS: Record<
	string,
	IHolidayIllustrationProps | null
> = {
	US_INDEPENDENCE: {
		desktop: {
			illustrationType: 'animation',
			assetUrl:
				'https://cdn-imgix-open.headout.com/holiday-theming/exp-gallery/us-independence-common.riv',
			artboard: 'MB dWeb Fireworks',
			anchor: 'bottom',
		},
		mobile: {
			illustrationType: 'animation',
			assetUrl:
				'https://cdn-imgix-open.headout.com/holiday-theming/exp-gallery/us-independence-common.riv',
			artboard: 'mWeb and app Fireworks',
			anchor: 'bottom',
		},
	},
};

export const HOLIDAY_CONFIG_LIST: Record<string, IHolidayProps> = {
	KSC_CELEBRATION: {
		illustration: HOLIDAY_ILLUSTRATIONS.US_INDEPENDENCE,
		startDate: '2025-08-01',
		endDate: '2025-12-30',
		includedCollectionIDs: [3111, 234],
	},
};
