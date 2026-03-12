import dynamic from 'next/dynamic';

import LazyComponent from 'Components/common/lazyComponent';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { trackEvent, trackSectionViews } from 'Utils/analytics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	HOME_PAGE,
} from 'Constants/analytics';

import type { THowHOWorksCarouselSliceProps } from './types';

const HowHOWorksCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarousel" */ '@headout/espeon/components/common/HowHOWorksCarousel'
	).then(mod => mod.HowHOWorksCarousel),
);

const HowHOWorksCarouselSlice = ({
	isMobile,
	sectionViewedEvent,
}: THowHOWorksCarouselSliceProps) => (
	<TrackScrollIntoView
		callback={trackSectionViews(sectionViewedEvent, HOME_PAGE.HOW_HO_WORKS)}
	>
		<LazyComponent placeHolderHeight='417px'>
			<HowHOWorksCarousel
				heading='How Headout makes choosing experiences effortless'
				isMobile={isMobile}
				onNavigationClick={(direction: 'prev' | 'next') => {
					trackEvent({
						eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
						[ANALYTICS_PROPERTIES.DIRECTION]:
							direction === 'prev' ? 'Backward' : 'Forward',
						[ANALYTICS_PROPERTIES.SECTION]: HOME_PAGE.HOW_HO_WORKS,
					});
				}}
			/>
		</LazyComponent>
	</TrackScrollIntoView>
);

export default HowHOWorksCarouselSlice;
