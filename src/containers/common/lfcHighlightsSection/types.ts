export type THighlightObj = {
	name: string;
	description: string;
	imageUrl: string;
};
export type TProps = {
	highlights: THighlightObj[];
	isPopupItem?: boolean;
};
