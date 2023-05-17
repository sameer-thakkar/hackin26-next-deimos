export type TProps = {
	rtl?: boolean;
	loop?: boolean;
	batching?: boolean;
	renderBatchSize?: number;
	autoPlay?: boolean;
	autoPlayTimeMs?: number;
	onSlideChanged?: (index: number) => void;
	nextPrevControls?: boolean;
	children: React.ReactNode[];
};

export type TIndexRange = {
	lower: number;
	upper: number;
};

export type TDirection = 'forward' | 'backward';
