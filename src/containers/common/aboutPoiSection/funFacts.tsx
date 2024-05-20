import React, { useEffect, useRef, useState } from 'react';

import Star from 'Assets/svg/descriptors/star';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { StyledFunFactsContainer } from './styles';

const FunFactsSection = ({ funFacts }: { funFacts: string[] }) => {
	const ref = useRef<HTMLDivElement | null>(null);
	const isOnScreen = useOnScreen({ ref });
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);

	useEffect(() => {
		if (!isViewedEventTracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.DID_YOU_KNOW,
			});
			setIsViewedEventTracked(true);
		}
	}, [isOnScreen, isViewedEventTracked]);

	return (
		<StyledFunFactsContainer>
			<div ref={ref} className='content-container'>
				<div className='title'>{strings.DID_YOU_KNOW}</div>
				<ul className='list'>
					{funFacts?.slice(0, 5).map(fact => (
						<li key={fact} className='list-item'>
							<Star />
							<span className='block'>{fact}</span>
						</li>
					))}
				</ul>
			</div>
		</StyledFunFactsContainer>
	);
};

export default FunFactsSection;
