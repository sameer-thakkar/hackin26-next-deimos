export type TCampaignConfig = {
	name: string;
	code: string;
	discountValue: number;
	minOrderValue: number;
	maxDiscountValue: number;
	validity: number;
	cookieValidity: number;
	eligibleCampaignIds: string[];
	cities: string[];
	languages: string[];
	discountType: 'percentage' | 'fixed';
	autoApply: boolean;
};

export type TCampaignConfigMap = {
	[key: string]: TCampaignConfig;
};
