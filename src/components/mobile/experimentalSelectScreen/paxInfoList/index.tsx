import React, { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useVariantCard } from 'Contexts/variantContext';
import { parseMarkdownToList } from 'Utils/gen';
import { getBooking } from 'Utils/stateUtils';

import { AnimatedCard } from '../variants/variantCard/components/animatedCard';

import { InfoBox } from './styles';

export const PaxInfoSection = ({ markdown }: any) => {
	const { tgid } = useVariantCard();

	const [isOpen, setIsOpen] = useState(false);
	const cardRef = useRef<HTMLDivElement | null>(null);
	const infoBoxRef = useRef<HTMLDivElement | null>(null);

	const isSingleItem = parseMarkdownToList(markdown)?.length <= 1;
	const { selectedTourId } =
		useAppSelector(state => getBooking(state, tgid)) ?? {};

	return (
		<InfoBox
			$isOpen={isOpen}
			$hasBottomBar={selectedTourId}
			$clampText={!isSingleItem}
			ref={infoBoxRef}
		>
			<AnimatedCard
				ref={cardRef}
				updateParentState={setIsOpen}
				minHeightOverride={isSingleItem ? 100 : 42}
				secondaryContent={
					<div className='openList'>
						<ReactMarkdown>{markdown}</ReactMarkdown>
					</div>
				}
				showToggleButton={!isSingleItem}
				isPaxInfo={true}
			></AnimatedCard>
		</InfoBox>
	);
};
