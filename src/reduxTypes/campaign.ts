export type TDiscountInfo = {
	discountValue: number;
	discountType: 'percentage' | 'fixed';
	discountCode?: string;
	minOrderValue?: number;
	maxDiscountValue?: number;
	campaignId?: string;
};

export type TCampaignState = {
	campaignExpiry?: number; // Unix timestamp in milliseconds
	showCampaignAppliedModal: boolean;
	discountInfo?: TDiscountInfo;
	autoApplied: boolean;
	campaignId?: string;
	isMysteryCampaign?: boolean;
};
