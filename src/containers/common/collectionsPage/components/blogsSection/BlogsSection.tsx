import { useMemo } from 'react';

import { Box } from '@headout/eevee';
import type { TBlogCardItem } from '@headout/espeon/components/BlogCardCarousel';
import { BlogCardCarousel } from '@headout/espeon/components/BlogCardCarousel';
import { PageSection } from '@headout/espeon/components/common/PageSection';

import {
	blogCardCarouselOverrideStyles,
	loadingPlaceholderStyle,
	pageSectionOverrideStyles,
} from 'Containers/common/collectionsPage/components/blogsSection/styles';
import { useBlogsByCollection } from 'Containers/common/collectionsPage/hooks/useBlogsByCollection';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { isBot } from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';

import type { TBlogsSectionProps } from './types';

export const BlogsSection = ({
	collectionId,
	heading,
	isMobile = false,
}: TBlogsSectionProps) => {
	const isBotRequest = useAppSelector(isBot);
	const { blogs, loading, error } = useBlogsByCollection(collectionId, {
		enabled: !isBotRequest,
	});

	// Transform Zustand blogs to Espeon BlogCardCarousel format
	const blogItems = useMemo<TBlogCardItem[]>(() => {
		return blogs
			.filter(blog => blog?.title && blog?.url && blog?.image)
			.map(blog => ({
				image: blog.image,
				title: blog.title,
				url: blog.url,
				subText: blog.subtext,
			}));
	}, [blogs]);

	const handleBlogCardClick = (properties: {
		cardTitle: string;
		ranking: number;
	}) => {
		scheduleIdleTask(() =>
			trackEvent({
				eventName: ANALYTICS_EVENTS.BLOG_SECTION.BLOG_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.RANKING]: properties.ranking,
				[ANALYTICS_PROPERTIES.CARD_TITLE]: properties.cardTitle,
				[ANALYTICS_PROPERTIES.BLOG_CARD_TYPE]:
					COLLECTION_PAGE.BLOG_CARD_TYPE_GENERAL,
			}),
		);
	};

	const sectionOverrideStyles = pageSectionOverrideStyles.raw();

	if (loading) {
		return <Box className={loadingPlaceholderStyle} />;
	}

	if (error || !blogItems.length) {
		return null;
	}

	return (
		<PageSection showHeading={false} overrideStyles={sectionOverrideStyles}>
			<BlogCardCarousel
				title={heading}
				items={blogItems}
				variant={isMobile ? 'vertical' : 'swiper'}
				cardVariant='guide'
				background='transparent'
				showNavigation={true}
				trackingContext={{
					onBlogCardClicked: handleBlogCardClick,
				}}
				overrideStyles={blogCardCarouselOverrideStyles}
			/>
		</PageSection>
	);
};
