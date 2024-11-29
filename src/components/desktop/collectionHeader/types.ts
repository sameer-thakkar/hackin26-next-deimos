export type TCollectionHeaderDesktopProps = {
	items: any[]; // TODO replace with TJumpLinkItem
	hasReviews: boolean;
	collectionsInfo: {
		pageTitle: string;
		subtext: string;
	};
	collectionBannerMedia: {
		images: {
			url: string;
			alt: string;
		}[];
		video?: {
			url: string;
		};
	};
};
