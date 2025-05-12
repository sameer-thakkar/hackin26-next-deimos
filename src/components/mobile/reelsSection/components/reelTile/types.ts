export type TReelTileProps = {
	poster: {
		url: string;
		alt: string;
	};
	openReelPopup: () => void;
	creatorId: string;
	reelInfo: any;
	isPlaying: boolean;
	removeFromPlayableReels: (reelIndex: number) => void;
	addToPlayableReels: (reelIndex: number) => void;
	reelIndex: number;
	onEnded: () => void;
};
