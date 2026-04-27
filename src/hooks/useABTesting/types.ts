export type TUseAbTesting = {
	experimentName: string;
	noTrack?: boolean;
	additionalEventProps?: Record<string, unknown>;
	customEligibilityCheckFn?: () => boolean;
};
