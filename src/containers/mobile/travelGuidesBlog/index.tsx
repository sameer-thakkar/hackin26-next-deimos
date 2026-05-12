import { BlogCardCarousel } from '@headout/espeon/components/BlogCardCarousel';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';

import type { TTravelGuidesBlogProps } from './types';

const TravelGuidesBlog = ({ items, index }: TTravelGuidesBlogProps) => {
	const intl = useIntlAdapter();
	const tipsTricksKey = intl.t('TIPS_TRICKS_AND_MORE');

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
				[ANALYTICS_PROPERTIES.SECTION]: tipsTricksKey,
			});
		},
	};

	return (
		<BlogCardCarousel
			items={items}
			title={tipsTricksKey}
			trackingContext={trackingContext}
			variant='simple'
			background='dark'
			data-testid='travel-guides-blog-mobile'
		/>
	);
};

export default TravelGuidesBlog;
