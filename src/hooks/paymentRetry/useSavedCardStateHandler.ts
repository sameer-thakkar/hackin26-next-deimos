import { useState } from 'react';

export type TSavedCardState = {
	savedCardId?: string;
	tokenizedCvv?: string;
	isCvvRequired?: boolean;
	cardScheme?: string;
	cardBin?: string;
};

export const useSavedCardStateHandler = () => {
	const [savedCardDetails, setSavedCardDetails] = useState<TSavedCardState>({
		savedCardId: undefined,
		tokenizedCvv: '',
		isCvvRequired: false,
		cardScheme: '',
		cardBin: '',
	});

	return { savedCardDetails, setSavedCardDetails };
};
