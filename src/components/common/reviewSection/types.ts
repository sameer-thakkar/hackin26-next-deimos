import type { SystemStyleObject } from '@headout/pixie/types';

import type { reviewSectionStylesRecipe } from './styles';

export type TReviewSectionProps = {
	collectionId?: string;
	lang: string;
	isMobile?: boolean;
	city?: string;
	persona?: number;
	categoryId?: number;
	subCategoryId?: number;
	loading?: boolean;
	overrideStyles?: {
		[key in keyof ReturnType<
			typeof reviewSectionStylesRecipe
		>]: SystemStyleObject;
	};
	onScrollIntoView?: (ref: any) => void;
};
