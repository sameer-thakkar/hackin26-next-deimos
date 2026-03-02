export enum ClaimStatus {
	SUCCESS = 'success',
	DUPLICATE = 'duplicate',
	ERROR = 'error',
}

export type TClaimStatus = ClaimStatus | null;

export type TClaimSwipesheetProps = {
	open: boolean;
	claimStatus: TClaimStatus;
	onClose: () => void;
	campaignId?: string;
	email?: string;
};
