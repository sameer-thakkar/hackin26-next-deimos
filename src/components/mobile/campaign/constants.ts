import type { TCampaignConfigMap } from 'Components/mobile/campaign/types';

import { TIME } from 'Constants/constants';

export const CAMPAIGN_NAME_TO_KEY: {
	[key: string]: string;
} = {
	tofu: 'TOFU',
};

export const CAMPAIGN_CONFIG: TCampaignConfigMap = {
	TOFU: {
		name: 'tofu',
		code: 'EXPLR10',
		discountValue: 10,
		minOrderValue: 40,
		maxDiscountValue: 50,
		validity: TIME.IN_DAYS,
		cookieValidity: TIME.IN_WEEK * 3,
		eligibleCampaignIds: [
			'22408081879',
			'11761862393',
			'22311364500',
			'22412340202',
			'21412980869',
		],
		cities: ['ROME', 'SINGAPORE'],
		languages: ['en'],
		discountType: 'percentage',
		autoApply: true,
	},
};

export const STICKY_BANNER_RESTRICTED_PAGES = [
	'/confirmation',
	'/help',
	'/voucher',
	'/manage-booking',
	'/profile',
	'/search',
	'/apps',
	'/recommendations',
	'/choose-alternative',
	'/retry-payment',
];
