import type { ReactNode } from 'react';
import type { RequireExactlyOne } from 'type-fest';

export type TProps = RequireExactlyOne<
	{
		city?: string;
		collection?: string;
		persona?: number;
		isDesktop?: boolean;
		variant?: 'light' | 'dark';
		heading?: string;
		customIllustration?: ReactNode;
		index?: number;
		isDayTripsCollection?: boolean;
		categoryId?: number;
		subCategoryId?: number;
		ratingPosition?: 'right' | 'bottom';
	},
	'city' | 'collection'
>;
