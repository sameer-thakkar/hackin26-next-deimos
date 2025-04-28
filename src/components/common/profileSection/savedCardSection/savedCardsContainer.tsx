import { NoSavedCard } from 'Components/common/profileSection/savedCardSection/noSavedCard';
import { SavedCardsList } from 'Components/common/profileSection/savedCardSection/savedCardsList';
import { SavedCardsListLoading } from 'Components/common/profileSection/savedCardSection/savedCardsListLoading';

import { useGetSavedCards } from 'Hooks/payment/useGetSavedCards';

interface SavedCardsContainerProps {
	isMobile?: boolean;
}

export const SavedCardsContainer = ({
	isMobile = false,
}: SavedCardsContainerProps) => {
	const { isLoading, noSavedCards } = useGetSavedCards();

	// Handle loading state
	if (isLoading) {
		return <SavedCardsListLoading />;
	}

	// Handle no saved cards state
	if (noSavedCards) {
		return <NoSavedCard isMobile={isMobile} />;
	}

	// Handle success state with data
	return <SavedCardsList />;
};
