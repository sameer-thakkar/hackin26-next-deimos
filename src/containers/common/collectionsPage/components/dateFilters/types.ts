export type TAvailabilityFilter = 'all' | 'today' | 'tomorrow';

export type TDateFiltersProps = {
	/** Currently selected filter */
	selectedFilter: TAvailabilityFilter;

	/** Available filters (filters that have products) */
	availableFilters: TAvailabilityFilter[];

	/** Whether the filters are loading */
	isLoading?: boolean;

	/** Callback when filter is changed */
	onFilterChange: (filter: TAvailabilityFilter) => void;
};
