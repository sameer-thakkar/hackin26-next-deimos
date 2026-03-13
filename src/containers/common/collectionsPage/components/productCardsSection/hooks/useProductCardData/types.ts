import type { TAvailabilityFilter } from '../../types';

export interface UseProductCardDataProps {
	collectionId: string;
	availabilityFilter: TAvailabilityFilter;
	highlightedProductId?: string | number;
	onAvailableFiltersChange?: (filters: TAvailabilityFilter[]) => void;
}
