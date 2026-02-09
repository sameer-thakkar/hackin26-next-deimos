import { createTrackingHandler } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

export const generateCardTrackingContext = ({
	pageType,
}: {
	pageType: string;
}) => {
	return {
		contentCardClicked: createTrackingHandler(
			ANALYTICS_EVENTS.BLOCKS.CONTENT_CARD_CLICKED,
			{
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: pageType,
			},
		),
		videoPlayerOpened: createTrackingHandler(
			ANALYTICS_EVENTS.BLOCKS.VIDEO_PLAYER_OPENED,
			{
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: pageType,
			},
		),
		ytVideoPlayed: createTrackingHandler(
			ANALYTICS_EVENTS.BLOCKS.YT_VIDEO_PLAYED,
			{
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: pageType,
			},
		),
	};
};
