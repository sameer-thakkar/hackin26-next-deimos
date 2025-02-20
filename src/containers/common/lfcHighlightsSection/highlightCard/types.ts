import type { MediaType, TMedia } from 'ReduxTypes/generics';

export type THighlightContentBody = {
	name: string;
	description: string;
};

export type THighlightProps = THighlightContentBody & {
	index: number;
	isIntersecting?: boolean;
	scrolledPast: boolean;
	media: TMedia<MediaType.IMAGE>;
	isPopupItem?: boolean;
	onClickSeeMore?: (index: number) => void;
	trackCardInView?: (index: number) => void;
};
