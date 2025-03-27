import React, { useEffect, useRef } from 'react';

import { WhyWithHOSection } from '@headout/espeon/components/WhyWithHOSection';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import {
	WHY_DAY_TRIPS_WITH_HO_IMAGES,
	WHY_DAY_TRIPS_WITH_HO_SECTION_ID,
} from './constants';

const WhyDayTripsWithHoSection = ({
	isDesktop = true,
}: {
	isDesktop?: boolean;
}) => {
	const whyWithHoSectionRef = useRef<HTMLDivElement>(null);

	const isWhyWithHoSectionVisible = useOnScreen({
		ref: whyWithHoSectionRef,
		disconnectAfterOneIntersection: true,
	});

	useEffect(() => {
		if (!isWhyWithHoSectionVisible) return;

		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]:
				COLLECTION_PAGE.WHY_DAY_TRIPS_WITH_HO,
		});
	}, [isDesktop, isWhyWithHoSectionVisible]);

	return (
		<div
			data-qa-marker='qaid-why-day-trips-with-ho-section'
			id={WHY_DAY_TRIPS_WITH_HO_SECTION_ID}
			ref={whyWithHoSectionRef}
		>
			<WhyWithHOSection
				title={strings.DAY_TRIPS.WHY_WITH_HO.TITLE}
				isDesktop={isDesktop}
				items={[
					{
						title: strings.DAY_TRIPS.WHY_WITH_HO.CURATED_EXPERIENCES
							.TITLE,
						description:
							strings.DAY_TRIPS.WHY_WITH_HO.CURATED_EXPERIENCES
								.DESCRIPTION,
						image: WHY_DAY_TRIPS_WITH_HO_IMAGES.CURATED_EXPERIENCES,
					},
					{
						title: strings.DAY_TRIPS.WHY_WITH_HO.EXPERT_GUIDES
							.TITLE,
						description:
							strings.DAY_TRIPS.WHY_WITH_HO.EXPERT_GUIDES
								.DESCRIPTION,
						image: WHY_DAY_TRIPS_WITH_HO_IMAGES.EXPERT_GUIDES,
					},
					{
						title: strings.DAY_TRIPS.WHY_WITH_HO.FLEXI_CANCELLATION
							.TITLE,
						description:
							strings.DAY_TRIPS.WHY_WITH_HO.FLEXI_CANCELLATION
								.DESCRIPTION,
						image: WHY_DAY_TRIPS_WITH_HO_IMAGES.FLEXI_CANCELLATION,
					},
					{
						title: strings.DAY_TRIPS.WHY_WITH_HO.GUEST_SUPPORT
							.TITLE,
						description:
							strings.DAY_TRIPS.WHY_WITH_HO.GUEST_SUPPORT
								.DESCRIPTION,
						image: WHY_DAY_TRIPS_WITH_HO_IMAGES.GUEST_SUPPORT,
					},
				]}
			/>
		</div>
	);
};

export default WhyDayTripsWithHoSection;
