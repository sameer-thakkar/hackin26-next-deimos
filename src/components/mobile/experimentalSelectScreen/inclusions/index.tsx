import React, { FC, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useSelector } from 'react-redux';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import { parseMarkdownToList } from 'Utils/gen';
import { getBooking } from 'Utils/stateUtils';

import { AnimatedCard } from '../variants/variantCard/components/animatedCard';

import { InfoBox } from './styles';

interface InclusionsProps {
	markdown: string;
	setMoreDetailsExpanded: (state: boolean) => void;
}

export const Inclusions: FC<InclusionsProps> = ({
	markdown,
	setMoreDetailsExpanded,
}) => {
	const [isOpen, setIsOpen] = useState(false);

	const { tgid } = useVariantCard();
	const { selectedTourId } = useSelector((state: any) =>
		getBooking(state, tgid),
	);

	const isSingleItem = parseMarkdownToList(markdown)?.length <= 2;
	const cardRef = useRef<HTMLDivElement | null>(null);
	const infoBoxRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		setMoreDetailsExpanded(isOpen);
	}, [isOpen]);

	return (
		<InfoBox
			$isOpen={isOpen}
			$hasBottomBar={!!selectedTourId}
			$clampText={false}
			ref={infoBoxRef}
		>
			<AnimatedCard
				ref={cardRef}
				fullComponentButton={!isSingleItem}
				updateParentState={setIsOpen}
				overrideMargin={true}
				minHeightOverride={37}
				secondaryContent={
					<div className='openList'>
						<ReactMarkdown>{markdown}</ReactMarkdown>
					</div>
				}
				trackReadMoreClick={() => {
					trackEvent({
						eventName: 'Variant Inclusions Interacted',
						Action: isOpen ? 'Collapse' : 'Expand',
					});
				}}
				showToggleButton={!isSingleItem}
			/>
		</InfoBox>
	);
};
