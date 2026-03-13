import { BlogCardCarousel } from '@headout/espeon/components/BlogCardCarousel';

import { trackEvent } from 'Utils/analytics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import type { TTravelGuidesBlogProps } from './types';

const TravelGuidesBlog = ({ items, index }: TTravelGuidesBlogProps) => {
	const handleSectionViewed = () => {
		// Track as City Page Section Viewed for Get Inspired section
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: CITY_PAGE.GET_INSPIRED,
			[ANALYTICS_PROPERTIES.RANKING]: Math.floor(index / 4),
			[ANALYTICS_PROPERTIES.INSERT_TYPE]: 'Blogs',
		});
	};

	const trackingContext = {
		onSectionViewed: handleSectionViewed,
		onBlogCardClicked: ({
			cardTitle,
			ranking,
			pageUrl,
		}: {
			cardTitle: string;
			ranking: number;
			pageUrl: string;
		}) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.BLOG_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.CARD_TITLE]: cardTitle,
				[ANALYTICS_PROPERTIES.RANKING]: ranking,
				[ANALYTICS_PROPERTIES.PAGE_URL]: pageUrl,
				[ANALYTICS_PROPERTIES.SECTION]: strings.TIPS_TRICKS_AND_MORE,
			});
		},
	};

	return (
		<BlogCardCarousel
			items={items}
			title={strings.TIPS_TRICKS_AND_MORE}
			trackingContext={trackingContext}
			variant='simple'
			background='dark'
			data-testid='travel-guides-blog-mobile'
		/>
	);
};

export default TravelGuidesBlog;
