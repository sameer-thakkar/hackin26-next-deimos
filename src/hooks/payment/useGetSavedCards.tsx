import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import type { TSavedCard, TSavedCardsResponse } from 'src/types/pricing';
import { getUser } from 'src/utils/stateUtils';

import { useAppSelector } from 'Hooks/useAppSelector';
import { fetchSavedCardsApi } from 'Utils/paymentServices';

interface UseGetSavedCardsResult {
	savedCards: TSavedCard[] | null;
	isLoading: boolean;
	error: Error | null;
	noSavedCards: boolean; // Indicates whether there are no saved cards after loading
	refetch: () => void;
}

/**
 * Hook to fetch and get saved payment cards
 * @returns Object containing saved cards data, loading state, error state, empty state indicator, and refetch function
 */
export const useGetSavedCards = (): UseGetSavedCardsResult => {
	const {
		query: { lang },
	} = useRouter();
	const user = useAppSelector(state => getUser(state));

	const QUERY_KEYS = ['savedCards', lang, user?.userId];

	const {
		data: savedCardsResponse = null,
		isLoading,
		error,
		refetch,
	} = useQuery<TSavedCardsResponse | null, Error>(
		QUERY_KEYS,
		() => fetchSavedCardsApi({ lang: lang as string }),
		{
			enabled: !!user?.userId,
			refetchInterval: false,
			staleTime: 1000 * 60 * 60 * 2,
			cacheTime: 1000 * 60 * 60 * 2,
		},
	);

	const savedCards = savedCardsResponse?.savedCards || null;

	const noSavedCards =
		!isLoading &&
		(!savedCards ||
			(Array.isArray(savedCards) && savedCards.length === 0) ||
			!!error);

	return {
		savedCards,
		isLoading,
		error: error ?? null,
		noSavedCards,
		refetch,
	};
};
