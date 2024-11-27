export type TTravelGuidesBlogProps = {
	items: {
		image: {
			url: string;
			alt: string;
		};
		title: string;
		url: string;
		subText?: string;
	}[];
	index: number;
	cityDisplayName: string;
};
