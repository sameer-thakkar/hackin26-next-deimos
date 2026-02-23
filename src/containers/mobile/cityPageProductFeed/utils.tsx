import React, { type SVGProps } from 'react';

import { Icon } from '@headout/eevee';
import type { TOnixIconName } from '@headout/onix/web/utils/types';

// Filters expect a component-like SVG renderer, so wrap iconName in Icon.
export const createFilterIcon =
	(iconName: TOnixIconName) =>
	({ className, width, height }: SVGProps<SVGSVGElement>) =>
		(
			<Icon
				iconName={iconName}
				className={className}
				width={width}
				height={height}
			/>
		);
