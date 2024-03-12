import { ImageProps } from 'next/future/image';

export type ILayoutValue =
	| 'fill'
	| 'fixed'
	| 'intrinsic'
	| 'responsive'
	| undefined;

export interface CustomImageProps extends ImageProps {
	density?: number;
	height?: number;
	width?: number;
	useImg?: boolean;
	layout?: ILayoutValue;
	fill?: boolean;
	fit?: string;
	enhance?: boolean;
	cropFaces?: boolean;
	useEmptyPlaceholder?: boolean;
}
