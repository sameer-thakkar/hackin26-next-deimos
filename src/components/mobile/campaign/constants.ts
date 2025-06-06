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
			'22412340202',
			'21366894943',
			'22408081879',
			'22596225075',
			'21393312197',
			'11761862393',
			'22311346680',
			'21412980869',
			'22311364500',
			'21386973828',
			'21397371721',
			'22588199666',
			'22595899814',
			'19369509356',
			'22310017359',
			'22595882057',
			'22310017356',
			'19362601164',
		],
		cities: ['ROME', 'SINGAPORE', 'DUBAI', 'PARIS'],
		languages: ['en'],
		discountType: 'percentage',
		autoApply: true,
	},
};

export const MYSTERY_CITIES = ['ROME', 'PARIS'];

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
