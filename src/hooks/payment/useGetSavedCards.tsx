import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { fetchSavedCards } from 'src/thunks/paymentGateway';
import type { TSavedCard } from 'src/types/pricing';
import { getSavedCards, getUser } from 'src/utils/stateUtils';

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
	const dispatch = useDispatch();
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [error, setError] = useState<Error | null>(null);

	const savedCards = useSelector((state: any) => getSavedCards(state));
	const user = useSelector((state: any) => getUser(state));

	// Fix noSavedCards logic - separate error state from empty state
	const noSavedCards =
		!isLoading &&
		(!savedCards ||
			(Array.isArray(savedCards) && savedCards.length === 0) ||
			!!error);

	const fetchCards = useCallback(() => {
		try {
			setIsLoading(true);
			setError(null);
			dispatch(
				fetchSavedCards({
					lang: lang as string,
					skipApiCall: !user,
				}),
			);
		} catch (err) {
			setError(
				err instanceof Error
					? err
					: new Error('An error occurred while fetching saved cards'),
			);
		} finally {
			setIsLoading(false);
		}
	}, [dispatch, lang, user]);

	useEffect(() => {
		fetchCards();
	}, []);

	return {
		savedCards,
		isLoading,
		error,
		noSavedCards,
		refetch: fetchCards,
	};
};
