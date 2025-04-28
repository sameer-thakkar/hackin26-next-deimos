import { Text } from '@headout/eevee';

import { useGetSavedCards } from 'Hooks/payment/useGetSavedCards';

export const SavedCardCount = () => {
	const { error, isLoading, savedCards } = useGetSavedCards();

	if (isLoading || error || !savedCards || savedCards.length === 0) {
		return null;
	}

	return <Text>{savedCards.length}</Text>;
};
