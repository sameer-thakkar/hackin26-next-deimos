import type { CSSProperties } from 'react';

export interface PositionProperties {
	top?: CSSProperties['top'];
	bottom?: CSSProperties['bottom'];
	left?: CSSProperties['left'];
	right?: CSSProperties['right'];
}

export type TProps = {
	solidColor: string;
	gradientColor: string;
	positions: PositionProperties[];
	dimensions: {
		width: string;
		height: string;
	}[];
	blurLevel: number;
};
