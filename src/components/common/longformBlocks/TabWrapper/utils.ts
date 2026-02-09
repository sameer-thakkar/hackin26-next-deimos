import { createTrackingHandler } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

export const generateTabWrapperTrackingContext = ({
	pageType,
}: {
	pageType: string;
}) => {
	return {
		infoTabClicked: createTrackingHandler(
			ANALYTICS_EVENTS.BLOCKS.INFO_TAB_CLICKED,
			{
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: pageType,
			},
		),
	};
};
