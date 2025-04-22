import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';

import Conditional from 'Components/common/conditional';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { autoScrollToView } from 'Utils/scrollUtils';

import { strings } from 'Constants/strings';

import { AnimatedCard } from '../variants/variantCard/components/animatedCard';

import { InfoBox } from './styles';

export const InfoSection = ({
	bookPageInstructions,
}: {
	bookPageInstructions?: string;
}) => {
	const { tgid } = useVariantCard();
	const [isOpen, setIsOpen] = useState(false);
	const [clampText, setClampText] = useState(false);

	const isSingleItem = bookPageInstructions
		? bookPageInstructions.replace(/ /g, '')?.indexOf('\n-') === -1
		: false;

	const cardRef = useRef<HTMLDivElement | null>(null);
	const infoBoxRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		let timeoutClearer: () => void;
		let timeoutId: ReturnType<typeof setTimeout> | null = null;

		if (infoBoxRef.current) {
			timeoutClearer = autoScrollToView(infoBoxRef.current, isOpen, 300);
		}
		if (isOpen) {
			setClampText(false);
		} else {
			timeoutId = setTimeout(() => {
				setClampText(true);
			}, 300);
		}
		return () => {
			timeoutClearer?.();
			if (timeoutId) clearTimeout(timeoutId);
		};
	}, [isOpen, infoBoxRef]);

	return (
		<>
			<Conditional if={bookPageInstructions}>
				<InfoBox
					$isOpen={isOpen}
					$hasBottomBar={false}
					$clampText={clampText && !isSingleItem}
					$isDesktop={PlatformUtils.isDesktop()}
					ref={infoBoxRef}
					$isSingleItem={isSingleItem}
					className='select-page-info-box'
				>
					<AnimatedCard
						ref={cardRef}
						updateParentState={setIsOpen}
						minHeightOverride={isSingleItem ? 100 : 24}
						primaryContent={
							<h6>{strings.IMPORTANT_INFORMATION}</h6>
						}
						secondaryContent={
							<div className='openList'>
								<ReactMarkdown>
									{bookPageInstructions ?? ''}
								</ReactMarkdown>
							</div>
						}
						trackReadMoreClick={() => {
							trackEvent({
								eventName: 'Good To Know Clicked',
								Action: isOpen ? 'Collapse' : 'Expand',
							});
						}}
						isPaxInfo={true}
						showToggleButton={!isSingleItem}
					></AnimatedCard>
				</InfoBox>
			</Conditional>
		</>
	);
};
