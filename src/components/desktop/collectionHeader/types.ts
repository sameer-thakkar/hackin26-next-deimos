export type TCollectionHeaderDesktopProps = {
	items: any[]; // TODO replace with TJumpLinkItem
	collectionsInfo: {
		destination: {
			displayName: string;
		};
		cityCode: string;
		displayName: string;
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
