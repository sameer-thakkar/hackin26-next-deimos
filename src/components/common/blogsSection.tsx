import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utils */
import PlatformUtils from 'Utils/platformUtils';

/* Components */
import LateralCarousel from 'Components/common/lateralCarousel';
import MobileCarousel from 'Components/mobile/mobileCarousel';
import BlogCard from 'Components/common/blogCard';
import RenderOneOf from 'Components/common/renderOneOf';

/* Constants */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import {
	BLOG_POSTS_TYPE,
	BLOG_PAGE_TYPE,
	BROADWAY_COLLECTION_ID,
	LTD_COLLECTION_ID,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const BlogsContainer = styled.div<{ hasGreyBackground: boolean }>`
	margin-top: 4.8rem;

	${({ hasGreyBackground }) =>
		hasGreyBackground &&
		`
		padding-top: 2.4rem;
		background: ${colors.GREY_DS.G8};
	`}

	@media (min-width: 768px) {
		background: ${colors.WHITE};
		margin: 7.2rem auto;
	}
`;

export const SectionHeading = styled.h1`
	margin-bottom: 2.4rem;
	margin-left: 2.4rem;
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};

	@media (min-width: 768px) {
		margin-left: 0;
		margin-bottom: 2.8rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

const SpaceBlock = styled.div<{ space: number }>`
	width: 100%;
	height: ${({ space }) => `${space}rem`};
`;

export interface TBlogPostType {
	title: string;
	summary: string;
	imageUrl: string;
	type: string;
	url: string;
}

interface TBlogsSectionProps {
	pageType: string;
	posts: Array<TBlogPostType>;
	collectionId?: number;
	city?: string;
}

const BlogsSection = ({
	pageType,
	posts,
	city,
	collectionId,
}: TBlogsSectionProps): JSX.Element => {
	const isDesktop = PlatformUtils.isDesktop();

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

	const getBlogsCarousel = (blogPosts, forceCarousel = false) => {
		if (blogPosts.length === 1 && !forceCarousel)
			return (
				<>
					{isDesktop && <SpaceBlock space={1.2} />}
					<BlogCard
						blogPageType={blogPageType}
						post={blogPosts[0]}
						isFullWidth
					/>
				</>
			);

		const carouselSettings = {
			elementsToSlide: 2,
			elementsToShow: 4,
			isSubCategoryCarousel: true,
			isCollectionCarousel: false,
			isCardsArrowsRequired: true,
		};

		return (
			<RenderOneOf
				positionalConditions={[isDesktop, !isDesktop]}
				noDefault={false}
			>
				<LateralCarousel {...carouselSettings}>
					{blogPosts.map((post, index) => (
						<BlogCard
							blogPageType={blogPageType}
							key={post.title}
							post={post}
							rank={index}
						/>
					))}
				</LateralCarousel>
				<MobileCarousel>
					{blogPosts.map((post, index) => (
						<BlogCard
							blogPageType={blogPageType}
							key={post.title}
							post={post}
							rank={index}
						/>
					))}
				</MobileCarousel>
			</RenderOneOf>
		);
	};

	const getBlogsDataForCityBroadwayLtd = ({ isCity, isBroadway }) => {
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
								strings.BLOG.CITY_BLOG_HEADINGS[type],
								city,
						  )
						: isBroadway
						? strings.BLOG.BROADWAY_BLOG_HEADINGS[type]
						: strings.BLOG.LTD_BLOG_HEADINGS[type],
				});
		});

		return blogPosts;
	};

	const getCityOrBroadwayLTDBlogCards = ({ blogs, guide }) => {
		return (
			<>
				{blogs && blogs.length >= 1 && getBlogsCarousel(blogs, true)}
				{blogs.length >= 1 && guide ? (
					<SpaceBlock space={isDesktop ? 7.2 : 6.4} />
				) : (
					<SpaceBlock space={isDesktop ? 1.2 : 0} />
				)}
				{guide && (
					<BlogCard
						blogPageType={blogPageType}
						city={city}
						isFullWidth
						post={guide}
					/>
				)}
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
				return getBlogsCarousel(posts);
			case PAGE_TYPE.CATEGORY:
			case PAGE_TYPE.SUB_CATEGORY:
				return getBlogsCarousel(posts);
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
					strings.BLOG.CITY_SECTION_HEADING,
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

	return (
		<BlogsContainer
			className='blogs-section-container'
			hasGreyBackground={hasGreyBackground}
		>
			<SectionHeading className='section-heading'>
				{getSectionHeading()}
			</SectionHeading>
			{getBlogsSection()}
		</BlogsContainer>
	);
};

export default BlogsSection;
