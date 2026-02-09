import { createTrackingHandler } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

export const generateAccordionTrackingContext = ({
	pageType,
}: {
	pageType: string;
}) => {
	return {
		accordionToggled: createTrackingHandler(
			ANALYTICS_EVENTS.BLOCKS.ACCORDION_TOGGLED,
			{
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: pageType,
			},
		),
	};
};
