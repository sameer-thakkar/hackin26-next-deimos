import React, { useRef } from 'react';
import dynamic from 'next/dynamic';

import { Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import BlogCard from 'Components/common/blogCard';
import { BlogCardVariant } from 'Components/common/blogCard/interface';
import type {
	TBlogPostType,
	TBlogsSectionProps,
} from 'Components/common/blogsSection/interface';
import {
	BlogsContainer,
	MobileBlogsContainer,
	NoCarouselBlogsContainer,
	SectionHeaderContainer,
	sectionHeadingStyles,
} from 'Components/common/blogsSection/styles';
import Conditional from 'Components/common/conditional';
import type { CarouselRefActions } from 'Components/common/lateralCarousel';
import RenderOneOf from 'Components/common/renderOneOf';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import PlatformUtils from 'Utils/platformUtils';

import {
	BLOG_PAGE_TYPE,
	BLOG_POSTS_TYPE,
	BROADWAY_COLLECTION_ID,
	LTD_COLLECTION_ID,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const BlogGuideCard = dynamic(
	() =>
		import(
			/* webpackChunkName: "BlogGuideCard" */ 'Components/common/blogGuideCard'
		),
);
const LateralCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "LateralCarousel" */ 'Components/common/lateralCarousel'
		),
);
const NavigationButtons = dynamic(
	() =>
		import(
			/* webpackChunkName: "NavigationButtons" */ 'Components/desktop/navigationButtons'
		),
);

const BlogsSection = ({
	pageType,
	posts,
	city,
	collectionId,
	tofuVariant = false,
	onScrollIntoView,
}: TBlogsSectionProps): JSX.Element => {
	const isDesktop = PlatformUtils.isDesktop();

	const blogsCarouselRef = useRef<CarouselRefActions>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	const getBlogPageType = () => {
		switch (true) {
			case pageType === PAGE_TYPE.CITY:
				return BLOG_PAGE_TYPE.CITY;
			case pageType === PAGE_TYPE.COLLECTION &&
				collectionId === LTD_COLLECTION_ID:
				return BLOG_PAGE_TYPE.LTD;
			case pageType === PAGE_TYPE.COLLECTION &&
				collectionId === BROADWAY_COLLECTION_ID:
				return BLOG_PAGE_TYPE.BROADWAY;
			default:
				return BLOG_PAGE_TYPE.NORMAL;
		}
	};

	const populateBlogGuideInBlogPosts = (
		blogPosts: Array<TBlogPostType>,
		guide?: TBlogPostType,
	): Array<
		TBlogPostType & {
			isGuideCard?: boolean;
		}
	> => {
		if (guide) {
			return [{ ...guide, isGuideCard: true }, ...blogPosts];
		}

		return blogPosts;
	};

	const getBlogCardElement = (
		post: TBlogPostType & {
			isGuideCard?: boolean;
		},
		index: number,
	) => {
		return (
			<RenderOneOf
				positionalConditions={[
					Boolean(post.isGuideCard),
					!post.isGuideCard,
				]}
			>
				<BlogGuideCard
					post={post}
					blogPageType={blogPageType}
					city={city}
					rank={index}
					variant={tofuVariant ? 'light' : 'dark'}
				/>
				<BlogCard
					blogPageType={blogPageType}
					key={post.title}
					post={post}
					rank={index}
				/>
			</RenderOneOf>
		);
	};

	const getBlogsCarousel = ({
		blogPosts,
		forceCarousel = false,
		guide,
	}: {
		blogPosts: Array<TBlogPostType>;
		forceCarousel?: boolean;
		guide?: TBlogPostType;
	}) => {
		if (blogPosts.length <= 2 && !forceCarousel && !guide) {
			return (
				<NoCarouselBlogsContainer>
					{blogPosts.map((post, index) => (
						<BlogCard
							post={post}
							blogPageType={blogPageType}
							key={`blog-card-${index}`}
							variant={BlogCardVariant.SMALL}
						/>
					))}
				</NoCarouselBlogsContainer>
			);
		}

		const carouselSettings = {
			elementsToSlide: 2,
			elementsToShow: 4,
			isSubCategoryCarousel: true,
			isCollectionCarousel: false,
			isCardsArrowsRequired: true,
			hidePrevNextArrows: true,
			// Adding 2 since the width of the guide card = 2 blog card
			customChildrenLength: guide
				? blogPosts.length + 2
				: blogPosts.length,
		};

		return (
			<RenderOneOf
				positionalConditions={[isDesktop, !isDesktop]}
				noDefault={false}
			>
				<LateralCarousel
					carouselRef={blogsCarouselRef}
					onSlideChanged={onSlideChanged}
					{...carouselSettings}
				>
					{populateBlogGuideInBlogPosts(blogPosts, guide).map(
						(post, index) => getBlogCardElement(post, index),
					)}
				</LateralCarousel>
				<MobileBlogsContainer className='revamped-blogs-grid'>
					{populateBlogGuideInBlogPosts(blogPosts, guide).map(
						(post, index) => getBlogCardElement(post, index),
					)}
				</MobileBlogsContainer>
			</RenderOneOf>
		);
	};

	const getBlogsDataForCityBroadwayLtd = ({ isCity, isBroadway }: any) => {
		const unorderedPosts = [...posts];
		let blogPosts: any = {
			blogs: [],
		};
		const GUIDE_TYPE = isCity
			? BLOG_POSTS_TYPE.CITY_GUIDE
			: BLOG_POSTS_TYPE.LTD_BROADWAY_GUIDE;
		const BLOG_POSTS_TYPES = isCity
			? BLOG_POSTS_TYPE.CITY
			: BLOG_POSTS_TYPE.LTD_AND_BROADWAY;

		blogPosts.guide = unorderedPosts.find(post => post.type === GUIDE_TYPE);

		BLOG_POSTS_TYPES.forEach(type => {
			const index = unorderedPosts.findIndex(post => post.type === type);
			if (index !== -1)
				blogPosts.blogs.push({
					...unorderedPosts[index],
					title: isCity
						? strings.formatString(
								strings.BLOG.CITY_BLOG_HEADINGS[
									type as keyof typeof strings.BLOG.CITY_BLOG_HEADINGS
								],
								// @ts-ignore-next-line. To be fixed by the code owner
								city,
						  )
						: isBroadway
						? strings.BLOG.BROADWAY_BLOG_HEADINGS[
								type as keyof typeof strings.BLOG.BROADWAY_BLOG_HEADINGS
						  ]
						: strings.BLOG.LTD_BLOG_HEADINGS[
								type as keyof typeof strings.BLOG.LTD_BLOG_HEADINGS
						  ],
				});
		});

		return blogPosts;
	};

	const getCityOrBroadwayLTDBlogCards = ({ blogs, guide }: any) => {
		return (
			<>
				{blogs &&
					blogs.length >= 1 &&
					getBlogsCarousel({
						blogPosts: blogs,
						forceCarousel: true,
						guide,
					})}
			</>
		);
	};

	const getBlogsSection = () => {
		const isBroadway = blogPageType === BLOG_PAGE_TYPE.BROADWAY;
		const isLtd = blogPageType === BLOG_PAGE_TYPE.LTD;

		switch (pageType) {
			case PAGE_TYPE.COLLECTION:
				if (isBroadway || isLtd) {
					const { blogs, guide } = getBlogsDataForCityBroadwayLtd({
						isCity: false,
						isBroadway,
					});
					return getCityOrBroadwayLTDBlogCards({
						blogs,
						guide,
					});
				}
				return getBlogsCarousel({ blogPosts: posts });
			case PAGE_TYPE.CATEGORY:
			case PAGE_TYPE.SUB_CATEGORY:
				return getBlogsCarousel({ blogPosts: posts });
			case PAGE_TYPE.CITY:
				const { blogs, guide } = getBlogsDataForCityBroadwayLtd({
					isCity: true,
					isBroadway: false,
				});
				return getCityOrBroadwayLTDBlogCards({
					blogs,
					guide,
				});
			default:
				return null;
		}
	};

	const getSectionHeading = () => {
		switch (blogPageType) {
			case BLOG_PAGE_TYPE.CITY:
				return strings.formatString(
					tofuVariant
						? // @ts-ignore-next-line. To be fixed by the code owner
						  strings.BLOG.TIPS_TRICKS_AND_MORE
						: strings.BLOG.CITY_SECTION_HEADING,
					// @ts-ignore-next-line. To be fixed by the code owner
					city,
				);
			case BLOG_PAGE_TYPE.BROADWAY:
				return strings.BLOG.BROADWAY_SECTION_HEADING;
			case BLOG_PAGE_TYPE.LTD:
				return strings.BLOG.LTD_SECTION_HEADING;
			default:
				return strings.BLOG.SECTION_HEADING;
		}
	};

	const blogPageType = getBlogPageType();
	const isBroadwayOrLtdCollection =
		blogPageType === BLOG_PAGE_TYPE.BROADWAY ||
		blogPageType === BLOG_PAGE_TYPE.LTD;
	const isCityOrBroadwayLtdType =
		blogPageType === BLOG_PAGE_TYPE.CITY || isBroadwayOrLtdCollection;
	const hasGreyBackground = !isCityOrBroadwayLtdType && posts?.length === 1;
	const totalBlogsInCarousel = blogsCarouselRef?.current?.totalElements ?? 0;

	return (
		<BlogsContainer
			className='blogs-section-container'
			hasGreyBackground={hasGreyBackground}
		>
			<SectionHeaderContainer
				tofuVariant={tofuVariant}
				className='blogs-section-title'
			>
				<TrackScrollIntoView callback={onScrollIntoView}>
					<Text
						as='h2'
						className={cx(
							sectionHeadingStyles,
							'core-section-header-container section-heading',
						)}
					>
						{getSectionHeading()}
					</Text>
				</TrackScrollIntoView>
				<Conditional if={totalBlogsInCarousel > 4}>
					<NavigationButtons
						showLeftArrow={showLeftArrow}
						showRightArrow={showRightArrow}
						prevSlide={blogsCarouselRef.current?.prevSlide}
						nextSlide={blogsCarouselRef.current?.nextSlide}
					/>
				</Conditional>
			</SectionHeaderContainer>
			{getBlogsSection()}
		</BlogsContainer>
	);
};

export default BlogsSection;
