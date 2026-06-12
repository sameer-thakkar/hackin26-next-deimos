export type THeroSectionProps = {
	campaignId?: string;
	showHowItWorks?: boolean;
	isSlotAvailable?: boolean;
	deepLink?: string;
	signup?: string;
	creditAmount?: number;
	skipMinCartCheck?: boolean;
	marqueeLabel?: string;
	onClaimSuccess?: () => Promise<void>;
};

export type TSlotsAvailableHeroProps = {
	email: string;
	emailError: string | null;
	isLoading: boolean;
	signup?: string;
	creditAmount?: number;
	onEmailChange: (value: string) => void;
	onEmailBlur: () => void;
	onClaim: () => void;
};

export type TSignUpFormProps = {
	email: string;
	emailError: string | null;
	isLoading: boolean;
	onEmailChange: (value: string) => void;
	onEmailBlur: () => void;
	onClaim: () => void;
};

export type THeroBackgroundProps = {
	isSlotAvailable?: boolean;
};
