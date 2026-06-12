import type { TSearchContext } from 'Containers/common/searchPageV2/types';

export type TUseSearchV2AnalyticsArgs = {
	query: string;
	cityContext?: string;
};
export type TWithoutContext<TArgs> = Omit<TArgs, keyof TSearchContext>;
