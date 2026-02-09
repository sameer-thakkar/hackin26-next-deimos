import { createTrackingHandler } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

export const generateCardCarouselTrackingContext = ({
	pageType,
}: {
	pageType: string;
}) => {
	return {
		contentSectionLinkClicked: createTrackingHandler(
			ANALYTICS_EVENTS.BLOCKS.CONTENT_SECTION_LINK_CLICKED,
			{
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: pageType,
			},
		),
	};
};
