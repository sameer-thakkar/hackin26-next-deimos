import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import { getBookPageInstructions } from 'Utils/productUtils';
import { autoScrollToView } from 'Utils/scrollUtils';
import { getBooking, getProduct } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { AnimatedCard } from '../variants/variantCard/components/animatedCard';

import { InfoBox } from './styles';

export const InfoSection = () => {
	const { tgid } = useVariantCard();
	const product = useSelector(state => getProduct(state, tgid));
	const bookPageInstructions = getBookPageInstructions(product);
	const { selectedTourId } = useSelector(state => getBooking(state, tgid));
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
					$hasBottomBar={!!selectedTourId}
					$clampText={clampText && !isSingleItem}
					ref={infoBoxRef}
					className='select-page-info-box'
				>
					<AnimatedCard
						ref={cardRef}
						updateParentState={setIsOpen}
						minHeightOverride={isSingleItem ? 100 : 24}
						primaryContent={
							<>
								<h6>{strings.NEW_SELECT_PAGE.STAY_INFORMED}</h6>
							</>
						}
						secondaryContent={
							<div className='openList'>
								<ReactMarkdown>
									{bookPageInstructions}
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
