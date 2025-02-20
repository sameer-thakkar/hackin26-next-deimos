import { useState } from 'react';

import { scrollToCard } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/utils';

export const useActiveCard = () => {
	const [activeCardIndex, setActiveCardIndex] = useState(0);

	const handleCollectionCardClick = (
		event: React.MouseEvent,
		index: number,
	) => {
		if (index === activeCardIndex) {
			return setActiveCardIndex(-1);
		}

		setActiveCardIndex(index);
		const currentTarget = event.currentTarget;
		setTimeout(() => {
			scrollToCard(currentTarget);
		}, 200);
	};

	return {
		activeCardIndex,
		handleCollectionCardClick,
	};
};
