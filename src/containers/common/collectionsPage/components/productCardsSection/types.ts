export type TAvailabilityFilter = 'all' | 'today' | 'tomorrow';

/** Params passed when a product's info/details CTA is clicked */
export type TProductInfoClickParams = {
	productId: number;
	position: number;
	hasBooster?: boolean;
	boosterVolume?: string;
};

/** Tracking context for a product card interaction, without the product ID */
export type TProductCardTrackingContext = Omit<
	TProductInfoClickParams,
	'productId'
>;

export type TProductCardsSectionProps = {
	/** Collection ID to fetch products for */
	collectionId: string;

	/** Whether mobile variant should be rendered */
	isMobile?: boolean;

	/**
	 * Highlighted/pinned product ID (will show as "Your Pick").
	 * If provided and exists in the product list, this product will be moved to the front.
	 */
	highlightedProductId?: number;

	/** Whether to disable ratings label on all cards */
	disableRatingsLabel?: boolean;

	/**
	 * Availability filter to apply (all/today/tomorrow).
	 * When set to 'today' or 'tomorrow', only products with availability on that day will be shown.
	 * Default: 'all'
	 */
	availabilityFilter?: TAvailabilityFilter;

	/** Callback when product info/details is clicked (mobile only) */
	onInfoClick?: (params: TProductInfoClickParams) => void;

	/**
	 * Callback when available filters change.
	 * Returns array of filters that have products available.
	 * Example: ['all', 'today'] if products are available today but not tomorrow
	 */
	onAvailableFiltersChange?: (filters: TAvailabilityFilter[]) => void;

	/** If its a bot */
	isBot?: boolean;
};
