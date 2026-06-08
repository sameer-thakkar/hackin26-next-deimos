import dynamic from 'next/dynamic';

import LazyComponent from 'Components/common/lazyComponent';

import { trackEvent, trackSectionViews } from 'Utils/analytics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	HOME_PAGE,
} from 'Constants/analytics';

import { HOW_HO_WORKS_CAROUSEL_HEADING } from './constants';
import type { THowHOWorksCarouselSliceProps } from './types';

const HowHOWorksCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarousel" */ '@headout/espeon/components/common/HowHOWorksCarousel'
	).then(mod => mod.HowHOWorksCarousel),
);

const HowHOWorksCarouselSlice = ({
	isMobile,
	sectionViewedEvent,
	className,
	overrideStyles,
	sectionRank,
}: THowHOWorksCarouselSliceProps) => (
	<LazyComponent placeHolderHeight='417px'>
		<HowHOWorksCarousel
			heading={HOW_HO_WORKS_CAROUSEL_HEADING}
			isMobile={isMobile}
			className={className}
			overrideStyles={overrideStyles}
			onScrollIntoView={trackSectionViews(
				sectionViewedEvent,
				HOME_PAGE.HOW_HO_WORKS,
				sectionRank,
			)}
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
);

export default HowHOWorksCarouselSlice;
