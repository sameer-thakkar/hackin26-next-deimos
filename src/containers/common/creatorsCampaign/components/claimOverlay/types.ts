export enum ClaimStatus {
	SUCCESS = 'success',
	DUPLICATE = 'duplicate',
	ERROR = 'error',
	BROWSER_LIMIT = 'browser_limit',
}

export type TClaimStatus = ClaimStatus | null;

export type TClaimOverlayProps = {
	open: boolean;
	claimStatus: TClaimStatus;
	onClose: () => void;
	campaignId?: string;
	email?: string;
	deepLink?: string;
	skipMinCartCheck?: boolean;
};
