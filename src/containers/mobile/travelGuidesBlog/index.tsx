import { BlogCardCarousel } from '@headout/espeon/components/BlogCardCarousel';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import type { TTravelGuidesBlogProps } from './types';

const TravelGuidesBlog = ({ items, index }: TTravelGuidesBlogProps) => {
	const handleSectionViewed = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.VERTICAL_LIST_INSERT_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: strings.TIPS_TRICKS_AND_MORE,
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
			data-testid='travel-guides-blog-mobile'
		/>
	);
};

export default TravelGuidesBlog;
