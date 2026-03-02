export type THeroSectionProps = {
	campaignId?: string;
	showHowItWorks?: boolean;
	isSlotAvailable?: boolean;
	onClaimSuccess?: () => Promise<void>;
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
