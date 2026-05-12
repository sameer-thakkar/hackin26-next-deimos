import type { ReactNode } from 'react';

import type { SystemStyleObject } from '@headout/pixie/types';

type TResponsiveSkeletonValue =
	| string
	| {
			desktop: string;
			mobile: string;
	  };

export type TProductPageSectionSkeletonProps = {
	children: ReactNode;
	headingHeight?: TResponsiveSkeletonValue;
	headingWidth?: TResponsiveSkeletonValue;
	isMobile?: boolean;
	overrideStyles?: {
		content?: SystemStyleObject;
		heading?: SystemStyleObject;
		root?: SystemStyleObject;
	};
};
