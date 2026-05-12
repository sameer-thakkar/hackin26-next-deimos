import type { MouseEvent as ReactMouseEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import type { TBlogCardPropTypes } from 'Components/common/blogCard/interface';
import { BlogCardVariant } from 'Components/common/blogCard/interface';
import {
	BlogContentWrapper,
	BlogDescription,
	BlogImage,
	BlogName,
	StyledBlogCard,
} from 'Components/common/blogCard/styles';
import Image from 'Components/common/image';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BLOG_CARD_IMAGE_HEIGHT,
	BLOG_CARD_IMAGE_WIDTH,
	BLOG_FALLBACK_IMAGE,
	BLOG_POSTS_TYPE,
} from 'Constants/constants';

const isDesktop = PlatformUtils.isDesktop();

const BlogCard = ({ post, rank, variant }: TBlogCardPropTypes): JSX.Element => {
	const { title, url, imageUrl, summary } = post;
	const blogCardRef = useRef(null);
	const [isVisibilityTracked, setIsVisibilityTracked] = useState(false);
	const isOnScreen = useOnScreen({ ref: blogCardRef });
	const extractedTitle = extractInnerTextFromHTMLString(title);
	const extractedSummary = extractInnerTextFromHTMLString(summary);
	const [imageHeight, setImageHeight] = useState(
		BLOG_CARD_IMAGE_HEIGHT.desk.default,
	);
	const [imageWidth, setImageWidth] = useState(
		BLOG_CARD_IMAGE_WIDTH.desk.default,
	);

	const handleClick = (e: ReactMouseEvent<HTMLDivElement, MouseEvent>) => {
		e.preventDefault();
		e.stopPropagation();
		trackEvent({
			eventName: ANALYTICS_EVENTS.BLOG_SECTION.BLOG_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.RANKING]: rank,
			[ANALYTICS_PROPERTIES.CARD_TITLE]: extractedTitle,
			[ANALYTICS_PROPERTIES.BLOG_CARD_TYPE]:
				post.type === BLOG_POSTS_TYPE.CITY_GUIDE ||
				post.type === BLOG_POSTS_TYPE.LTD_BROADWAY_GUIDE
					? 'Guide'
					: 'General',
		});
		window.open(url);
	};

	const setImageDimensions = useCallback(() => {
		if (isDesktop && variant === BlogCardVariant.SMALL) {
			setImageWidth(BLOG_CARD_IMAGE_WIDTH.desk.small);
			setImageHeight(BLOG_CARD_IMAGE_HEIGHT.desk.small);
		} else if (isDesktop && variant !== BlogCardVariant.SMALL) {
			setImageWidth(BLOG_CARD_IMAGE_WIDTH.desk.default);
			setImageHeight(BLOG_CARD_IMAGE_HEIGHT.desk.default);
		} else {
			setImageWidth(BLOG_CARD_IMAGE_WIDTH.mweb.default);
			setImageHeight(BLOG_CARD_IMAGE_HEIGHT.mweb.default);
		}
	}, [variant, isDesktop]);

	useEffect(() => {
		if (!isVisibilityTracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.BLOG_SECTION.BLOG_CARD_VIEWED,
				[ANALYTICS_PROPERTIES.RANKING]: rank,
				[ANALYTICS_PROPERTIES.CARD_TITLE]: extractedTitle,
				[ANALYTICS_PROPERTIES.BLOG_CARD_TYPE]:
					post.type === BLOG_POSTS_TYPE.CITY_GUIDE ||
					post.type === BLOG_POSTS_TYPE.LTD_BROADWAY_GUIDE
						? 'Guide'
						: 'General',
			});
			setIsVisibilityTracked(true);
		}
	}, [isOnScreen]);

	useEffect(() => {
		setImageDimensions();
	}, [setImageDimensions]);

	return (
		<StyledBlogCard
			variant={variant}
			ref={blogCardRef}
			onClick={handleClick}
		>
			<BlogImage variant={variant}>
				<Image
					src={imageUrl || BLOG_FALLBACK_IMAGE}
					width={imageWidth}
					height={imageHeight}
					layout={'responsive'}
					alt={extractedTitle || ''}
					density={2.1}
				/>
			</BlogImage>
			<Link prefetch={false} href={url} legacyBehavior>
				<BlogContentWrapper target='_blank'>
					<BlogName
						variant={variant}
						dangerouslySetInnerHTML={{ __html: extractedTitle }}
					/>
					<BlogDescription
						variant={variant}
						dangerouslySetInnerHTML={{ __html: extractedSummary }}
					></BlogDescription>
				</BlogContentWrapper>
			</Link>
		</StyledBlogCard>
	);
};

export default BlogCard;
