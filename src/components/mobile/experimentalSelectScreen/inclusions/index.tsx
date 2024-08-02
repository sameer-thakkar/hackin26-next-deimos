import { FC, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { trackEvent } from 'Utils/analytics';

import { AnimatedCard } from '../variants/variantCard/components/animatedCard';

import { InfoBox } from './styles';

interface InclusionsProps {
	markdown: string;
	setMoreDetailsExpanded: (state: boolean) => void;
	defaultExpanded?: boolean;
	actionButtonText?: {
		expand: string;
		collapse: string;
	};
}

export const Inclusions: FC<InclusionsProps> = ({
	markdown,
	setMoreDetailsExpanded,
	defaultExpanded = false,
	actionButtonText,
}) => {
	const [isOpen, setIsOpen] = useState(defaultExpanded);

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
				showToggleButton={true}
				defaultOpen={defaultExpanded}
				actionButtonText={actionButtonText}
			/>
		</InfoBox>
	);
};
