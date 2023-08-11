// @ts-ignore
import type { RequireExactlyOne } from 'type-fest';

export type TProps = RequireExactlyOne<
	{
		city?: string;
		collection?: string;
		isDesktop?: boolean;
	},
	'city' | 'collection'
>;
