import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import { TBlogPostType } from 'Components/common/blogsSection';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RenderOneOf from 'Components/common/renderOneOf';

import { ChevronRightCitiesPage } from 'Assets/svg/feedPage';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { onEnterKeyPress } from 'Utils/gen';
import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BLOG_FALLBACK_IMAGE,
	BLOG_PAGE_TYPE,
	BLOG_POSTS_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

interface TStyledComponentsPropTypes {
	isFullWidth?: boolean;
	isCityOrBroadwayLtdType?: boolean;
}

const StyledBlogCard = styled.div<TStyledComponentsPropTypes>`
	flex-shrink: 0;
	cursor: pointer;

	${({ isFullWidth }) =>
		isFullWidth
			? `
	display: flex;
	justify-content: center;
	flex-direction: column;
	padding: 0 2.4rem 2.4rem;
	
	@media (min-width: 768px) {
		flex-direction: row;
		justify-content: flex-start;
		background: ${colors.GREY_DS.G8};
		border-radius: 1.6rem;
		padding: 0;
	}
	`
			: `	
	margin: 0 1.2rem;
	width: 28.2rem;
	
	@media (min-width: 768px) {
		margin-top: 1.2rem;
		position: relative;
		top: 0;

		&:hover {
			position: relative;
			top: -0.3rem;
			transition: top 0.2s ease-in-out 0s;
		}
	}`}

	${({ isCityOrBroadwayLtdType }) =>
		isCityOrBroadwayLtdType &&
		`
		border-radius: 0.4rem;
		background: ${colors.GREY.FLOATING};
		padding: 0;
		margin: 0 2.4rem;

		@media (min-width: 768px) {
			margin: auto 0;
			background: ${colors.GREY.FLOATING};
			flex-direction: row-reverse;
			justify-content: space-between;
		}
	`}
`;

const BlogImage = styled.div<TStyledComponentsPropTypes>`
	overflow: hidden;
	border-radius: 0.4rem;
	width: 28.2rem;
	height: 17.6rem;
	margin-bottom: 0.8rem;

	img {
		height: 100%;
		width: 100%;
		object-fit: cover;
	}

	${({ isFullWidth }) =>
		isFullWidth &&
		`
	width: 100%;
	height: 100%;

	@media (min-width: 768px) {
		width: 38.4rem;
		height: 24rem;
		border-radius: 1.6rem 0 0 1.6rem;
		margin-right: 2.4rem;
		flex-shrink: 0;
	}
	`}

	${({ isCityOrBroadwayLtdType }) =>
		isCityOrBroadwayLtdType &&
		`
	border-radius: 0.4rem 0.4rem 0 0;

	@media (min-width: 768px) {
		margin-right: 0;
		border-radius: 0 1.6rem 1.6rem 0;
		width: 66rem;
		height: 34.6rem;
	}
	`}
`;

const BlogName = styled.h3<TStyledComponentsPropTypes>`
	color: ${colors.GREY_DS.G2};
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;

	${({ isFullWidth }) =>
		isFullWidth
			? `
	margin: 1.6rem 0;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};

	@media (min-width: 768px) {
		margin-top: 2.4rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}`
			: `
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};`}

	${({ isCityOrBroadwayLtdType }) =>
		isCityOrBroadwayLtdType &&
		`
	margin: 1.6rem 0 0.8rem 1.6rem;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}

	@media (min-width: 768px) {
		margin: 6rem 0 1.6rem 4rem;
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
	}
	`}
`;

const BlogDescription = styled.p<TStyledComponentsPropTypes>`
	&.blog-description {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};

		${({ isCityOrBroadwayLtdType }) =>
			isCityOrBroadwayLtdType
				? `
			margin: 0 1.6rem 2.4rem 1.6rem;`
				: `margin-bottom: 1.6rem;`};

		@media (min-width: 768px) {
			width: 88%;

			${({ isCityOrBroadwayLtdType }) =>
				isCityOrBroadwayLtdType
					? `
			margin-left: 4rem;
			margin-bottom: 3.2rem;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};`
					: `
			margin-bottom: 2.4rem;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};`}
		}
	}
`;

const SeeMoreLink = styled.a`
	display: flex;
	align-items: center;

	.action-link {
		color: ${colors.LINK_BLUE};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
	}

	svg {
		width: 1.6rem;
		height: 1.6rem;
		margin-left: 0.8rem;
	}

	&:hover {
		span {
			text-decoration: underline;
		}
	}
`;

const ActionButton = styled.a`
	padding: 1.1rem 1.6rem 1.3rem;
	margin: 0 0 1.6rem 1.6rem;
	border: 1px solid ${colors.PURPS};
	border-radius: 0.8rem;
	display: flex;
	width: fit-content;
	color: ${colors.PURPS};

	.action-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	}

	&:active,
	&:hover {
		color: ${colors.PURPS};
	}

	@media (min-width: 768px) {
		margin-left: 4rem;
	}
`;

interface TBlogCardPropTypes {
	post: TBlogPostType;
	blogPageType: string;
	isFullWidth?: boolean;
	city?: string;
	rank?: number;
}

const normaliseBlogSummary = (str: string) => {
	let summary = extractInnerTextFromHTMLString(str);
	summary = summary.replace('[&helip;]', '...');
	return summary;
};

const BlogCard = ({
	post,
	blogPageType,
	isFullWidth = false,
	city,
	rank,
}: TBlogCardPropTypes): JSX.Element => {
	const { title, url, imageUrl, summary } = post;

	const blogCardRef = useRef(null);
	const [isVisibilityTracked, setIsVisibilityTracked] = React.useState(false);
	const isOnScreen = useOnScreen({ ref: blogCardRef });
	const extractedSummary = normaliseBlogSummary(summary);
	const extractedTitle = extractInnerTextFromHTMLString(title);

	const handleClick = (e: any) => {
		e.preventDefault();
		e.stopPropagation();
		trackEvent({
			eventName: 'Blog Card Clicked',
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

	useEffect(() => {
		if (!isVisibilityTracked && isOnScreen) {
			trackEvent({
				eventName: 'Blog Card Viewed',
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

	if (isFullWidth) {
		const isCity = blogPageType === BLOG_PAGE_TYPE.CITY;
		const isBroadwayOrLtdCollection =
			blogPageType === BLOG_PAGE_TYPE.BROADWAY ||
			blogPageType === BLOG_PAGE_TYPE.LTD;
		const isCityOrBroadwayLtdType = isCity || isBroadwayOrLtdCollection;

		const getBlogDetails = (isHeading: any) => {
			let content: string | null = '';

			switch (blogPageType) {
				case BLOG_PAGE_TYPE.CITY:
					content = isHeading
						? strings.formatString(strings.BLOG.CITY_HEADING, city)
						: strings.BLOG.CITY_DESCRIPTION;
					break;
				case BLOG_PAGE_TYPE.BROADWAY:
					content = isHeading
						? strings.BLOG.BROADWAY_HEADING
						: strings.BLOG.BROADWAY_DESCRIPTION;
					break;
				case BLOG_PAGE_TYPE.LTD:
					content = isHeading
						? strings.BLOG.LTD_HEADING
						: strings.BLOG.LTD_DESCRIPTION;
					break;
				default:
					// @ts-ignore
					content = isHeading ? extractedTitle : extractedSummary;
					break;
			}

			return content;
		};

		return (
			<StyledBlogCard
				ref={blogCardRef}
				onClick={handleClick}
				onKeyDown={e => onEnterKeyPress(e, handleClick, e)}
				tabIndex={0}
				isCityOrBroadwayLtdType={isCityOrBroadwayLtdType}
				isFullWidth
			>
				<BlogImage
					isCityOrBroadwayLtdType={isCityOrBroadwayLtdType}
					isFullWidth
				>
					<Image
						src={imageUrl || BLOG_FALLBACK_IMAGE}
						width={384}
						height={240}
						layout={'responsive'}
						alt={extractedTitle || ''}
					/>
				</BlogImage>
				<div>
					<BlogName
						isFullWidth
						isCityOrBroadwayLtdType={isCityOrBroadwayLtdType}
						dangerouslySetInnerHTML={{
							__html: getBlogDetails(true) ?? '',
						}}
					/>
					<BlogDescription
						isCityOrBroadwayLtdType={isCityOrBroadwayLtdType}
						className='blog-description'
						dangerouslySetInnerHTML={{
							__html: getBlogDetails(false) ?? '',
						}}
					/>
					<Link href={url}>
						<RenderOneOf
							positionalConditions={[
								!isCityOrBroadwayLtdType,
								isCityOrBroadwayLtdType,
							]}
							noDefault={false}
						>
							<SeeMoreLink target='_blank'>
								<LSpan className='action-link'>
									{strings.READ_MORE}
								</LSpan>
								<ChevronRightCitiesPage />
							</SeeMoreLink>
							<ActionButton target='_blank'>
								<LSpan className='action-text'>
									{strings.GET_INSPIRED}
								</LSpan>
							</ActionButton>
						</RenderOneOf>
					</Link>
				</div>
			</StyledBlogCard>
		);
	}

	return (
		<StyledBlogCard ref={blogCardRef} onClick={handleClick}>
			<BlogImage>
				<Image
					src={imageUrl || BLOG_FALLBACK_IMAGE}
					width={282}
					height={176}
					layout={'responsive'}
					alt={extractedTitle || ''}
				/>
			</BlogImage>
			<Link href={url}>
				<a target='_blank' style={{ display: 'inline-block' }}>
					<BlogName
						dangerouslySetInnerHTML={{ __html: extractedTitle }}
					/>
				</a>
			</Link>
		</StyledBlogCard>
	);
};

export default BlogCard;
