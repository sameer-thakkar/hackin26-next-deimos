// @ts-ignore
import type { RequireExactlyOne } from 'type-fest';

export type TProps = RequireExactlyOne<
	{
		city?: string;
		collection?: string;
		persona?: number;
		isDesktop?: boolean;
		isDayTripsCollection?: boolean;
	},
	'city' | 'collection'
>;
