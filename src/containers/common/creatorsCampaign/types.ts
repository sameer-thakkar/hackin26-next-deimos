export type TCampaignMetadata = {
	signup?: string;
	marqueeLabel?: string;
	howItWorks?: {
		step1?: string;
		step2?: string;
		step3?: string;
	};
};

export type TCreatorsCampaignProps = {
	campaignId?: string;
	isSlotAvailable?: boolean;
	deepLink?: string;
	creditAmount?: number;
	skipMinCartCheck?: boolean;
	metadata?: TCampaignMetadata;
};
