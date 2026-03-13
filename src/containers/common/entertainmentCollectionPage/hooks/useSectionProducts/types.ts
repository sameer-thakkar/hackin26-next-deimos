export type TUseSectionProductsOptions = {
	/** Number of items to fetch per page */
	pageSize?: number;
	/** Threshold for prefetch trigger (remaining items before prefetching) */
	prefetchThreshold?: number;
	/** Custom callback when fetch completes (useful for scroll tracking) */
	onFetchComplete?: (previousLength: number) => void;
};
