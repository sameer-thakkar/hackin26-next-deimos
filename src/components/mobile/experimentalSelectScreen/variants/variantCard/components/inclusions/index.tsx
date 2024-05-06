import React, { useEffect, useRef, useState } from 'react';

import { trackEvent } from 'Utils/analytics';
import { isElementInViewport } from 'Utils/gen';
import { autoScrollToView } from 'Utils/scrollUtils';

import { AnimatedCard } from '../animatedCard';

import { InclusionSectionWrapper } from './styles';

const Inclusions = ({
	infoList,
	element,
	variantName,
	setMoreDetailsExpanded,
}: {
	infoList: string[];
	isSelected?: boolean;
	element: HTMLDivElement;
	variantName: string;
	setMoreDetailsExpanded: (state: boolean) => void;
}) => {
	let timeoutClearer: () => void;
	const [isInclusionsExpanded, setInclusionsExpanded] = useState(false);

	useEffect(() => {
		return () => timeoutClearer?.();
	}, []);

	const getPrimaryInclusions = () => {
		return (
			<ul>
				{infoList.slice(0, 2).map((item: any, index: number) => (
					<InclusionListItem key={index} item={item} />
				))}
			</ul>
		);
	};

	const getSecondaryInclusions = () => {
		return (
			<ul>
				{infoList
					.slice(2, infoList.length)
					.map((item: any, index: any) => (
						<InclusionListItem key={index} item={item} />
					))}
			</ul>
		);
	};

	const cardRef = useRef(null) as any;

	return (
		<InclusionSectionWrapper>
			<AnimatedCard
				primaryContent={getPrimaryInclusions()}
				secondaryContent={getSecondaryInclusions()}
				ref={cardRef}
				updateParentState={isOpen => {
					if (isOpen) {
						autoScrollToView(
							element,
							element && !isElementInViewport(element, 200),
							400,
						);
						setInclusionsExpanded(isOpen);
						setMoreDetailsExpanded(isOpen);
					}
				}}
				trackReadMoreClick={(label: string) => {
					trackEvent({
						eventName: 'Variant Inclusions Interacted',
						'Variant Name': variantName,
						label: label,
						Action: isInclusionsExpanded ? 'Collapse' : 'Expand',
					});
				}}
				showToggleButton={true}
			/>
		</InclusionSectionWrapper>
	);
};

const InclusionListItem = ({ item }: { item: string }) => (
	<li>
		<div className='bullet-container'>
			<div />
		</div>
		{item}
	</li>
);

export default Inclusions;
