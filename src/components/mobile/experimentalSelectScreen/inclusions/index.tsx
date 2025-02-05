import type { FC } from 'react';
import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useSelector } from 'react-redux';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import { getBooking } from 'Utils/crossSell/stateSelectors';
import { parseMarkdownToList } from 'Utils/gen';

import { AnimatedCard } from '../variants/variantCard/components/animatedCard';

import { InfoBox } from './styles';

interface InclusionsProps {
	markdown: string;
	setMoreDetailsExpanded: (state: boolean) => void;
	showFullContent: boolean;
	isCrossSell: boolean;
	defaultExpanded?: boolean;
	actionButtonText?: {
		expand: string;
		collapse: string;
	};
}

export const Inclusions: FC<InclusionsProps> = props => {
	const {
		markdown,
		setMoreDetailsExpanded,
		showFullContent,
		isCrossSell,
		defaultExpanded = false,
		actionButtonText,
	} = props;

	const [isOpen, setIsOpen] = useState(false);

	const { tgid } = useVariantCard();
	const { selectedTourId } = useSelector((state: any) =>
		getBooking(state, tgid, isCrossSell),
	);

	const isSingleItem = parseMarkdownToList(markdown)?.length <= 2;
	const cardRef = useRef<HTMLDivElement | null>(null);
	const infoBoxRef = useRef<HTMLDivElement | null>(null);

	useDidUpdateEffect(() => {
		setMoreDetailsExpanded(isOpen);
	}, [isOpen]);

	return (
		<InfoBox ref={infoBoxRef}>
			<AnimatedCard
				ref={cardRef}
				fullComponentButton={true}
				updateParentState={setIsOpen}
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
				showFullContent={showFullContent}
				showToggleButton={true}
				defaultOpen={defaultExpanded}
				actionButtonText={actionButtonText}
			/>
		</InfoBox>
	);
};
