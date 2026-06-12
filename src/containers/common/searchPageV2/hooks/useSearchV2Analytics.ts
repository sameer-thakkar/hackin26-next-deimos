import { useCallback } from 'react';

import type {
	TCollectionCardClickArgs,
	TFilterPillClickArgs,
	TOverallFilterAppliedArgs,
	TProductCardClickArgs,
	TShowMoreClickArgs,
} from 'Containers/common/searchPageV2/types';
import {
	trackSrpCollectionCardClicked,
	trackSrpCollectionCarouselScrolled,
	trackSrpFilterPillClicked,
	trackSrpOverallFilterApplied,
	trackSrpProductCardClicked,
	trackSrpProductCarouselScrolled,
	trackSrpSeeAllClicked,
	trackSrpShowMoreClicked,
} from 'Containers/common/searchPageV2/utils';

import type { TUseSearchV2AnalyticsArgs, TWithoutContext } from './types';

export const useSearchV2Analytics = ({
	query,
	cityContext,
}: TUseSearchV2AnalyticsArgs) => {
	const trackProductCardClicked = useCallback(
		(args: TWithoutContext<TProductCardClickArgs>) =>
			trackSrpProductCardClicked({ ...args, query, cityContext }),
		[query, cityContext],
	);

	const trackCollectionCardClicked = useCallback(
		(args: TWithoutContext<TCollectionCardClickArgs>) =>
			trackSrpCollectionCardClicked({ ...args, query, cityContext }),
		[query, cityContext],
	);

	const trackFilterPillClicked = useCallback(
		(args: TWithoutContext<TFilterPillClickArgs>) =>
			trackSrpFilterPillClicked({ ...args, query, cityContext }),
		[query, cityContext],
	);

	const trackOverallFilterApplied = useCallback(
		(args: TWithoutContext<TOverallFilterAppliedArgs>) =>
			trackSrpOverallFilterApplied({ ...args, query, cityContext }),
		[query, cityContext],
	);

	const trackShowMoreClicked = useCallback(
		(args: TWithoutContext<TShowMoreClickArgs>) =>
			trackSrpShowMoreClicked({ ...args, query, cityContext }),
		[query, cityContext],
	);

	const trackSeeAllClicked = useCallback(
		() => trackSrpSeeAllClicked({ query, cityContext }),
		[query, cityContext],
	);

	const trackProductCarouselScrolled = useCallback(
		() => trackSrpProductCarouselScrolled({ query, cityContext }),
		[query, cityContext],
	);

	const trackCollectionCarouselScrolled = useCallback(
		() => trackSrpCollectionCarouselScrolled({ query, cityContext }),
		[query, cityContext],
	);

	return {
		trackProductCardClicked,
		trackCollectionCardClicked,
		trackFilterPillClicked,
		trackOverallFilterApplied,
		trackShowMoreClicked,
		trackSeeAllClicked,
		trackProductCarouselScrolled,
		trackCollectionCarouselScrolled,
	};
};
