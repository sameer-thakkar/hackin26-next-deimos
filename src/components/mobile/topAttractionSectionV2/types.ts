export type TCollectionsArray = Array<{
	id: number;
	subtext: string;
	cardImageUrl: string;
	displayName: string;
}>;

export type TProps = {
	lang: string;
	collectionsArray: TCollectionsArray;
	cityCode: string;
	onScrollIntoView: () => void;
};
