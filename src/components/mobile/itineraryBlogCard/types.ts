import type { SVGProps } from 'react';

import type { TProps as TGradientProps } from 'Components/common/bgGradientLayer/types';

export type TProps = {
	index?: number;
	daysCount: number;
	fontColor: string;
	bagIcon: React.ComponentType<SVGProps<SVGSVGElement>>;
	url: string;
	pageTurnIcon: React.ComponentType<SVGProps<SVGSVGElement>>;
} & TGradientProps;
