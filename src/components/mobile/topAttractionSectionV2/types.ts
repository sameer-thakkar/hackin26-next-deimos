export type TProps = {
	lang: string;
	collectionsArray: Array<{
		id: number;
		subtext: string;
		cardImageUrl: string;
		displayName: string;
	}>;
	cityCode: string;
	onScrollIntoView: () => void;
};
