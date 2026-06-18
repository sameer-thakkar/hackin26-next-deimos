import type { MouseEvent as ReactMouseEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Button } from '@headout/eevee';

import type { BlogGuideCardProps } from 'Components/common/blogGuideCard/interface';
import {
	BlogBgBubbleImageContainer,
	BlogBgMapImageContainer,
	BlogGuideCardContent,
	BlogGuideCardImageContainer,
	BlogGuideCardWrapper,
	buttonWrapper,
	getInspiredButtonStyles,
} from 'Components/common/blogGuideCard/styles';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getBlogDetails } from 'Utils/blogUtils';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BLOG_GUIDE_CARD_IMAGE_HEIGHT,
	BLOG_GUIDE_CARD_IMAGE_WIDTH,
	BLOG_GUIDE_CARD_MAP_IMAGE_HEIGHT,
	BLOG_GUIDE_CARD_MAP_IMAGE_WIDTH,
	BLOG_PAGE_TYPE,
	CDN_IMGIX_BASE_SERVER,
} from 'Constants/constants';

const featuresList: Array<{
	icon: {
		url: string;
		alt: string;
	};
	description: string;
}> = [
	{
		icon: {
			url: `https://${CDN_IMGIX_BASE_SERVER}/blog-guide/Specials.svg`,
			alt: 'Specials',
		},
		description: 'Top attractions & hidden gems',
	},
	{
		icon: {
			url: `https://${CDN_IMGIX_BASE_SERVER}/blog-guide/Ticket.svg`,
			alt: 'Tickets',
		},
		description: 'Tips on tickets and timings',
	},
	{
		icon: {
			url: `https://${CDN_IMGIX_BASE_SERVER}/blog-guide/Food.svg`,
			alt: 'Food',
		},
		description: 'Best of food, shopping & fun',
	},
	{
		icon: {
			url: `https://${CDN_IMGIX_BASE_SERVER}/blog-guide/Shows.svg`,
			alt: 'Shows',
		},
		description: 'Seasonal and local events',
	},
];
const mapIcon = `https://${CDN_IMGIX_BASE_SERVER}/blog-guide/Map.svg`;

const bubbleIcon = `https://${CDN_IMGIX_BASE_SERVER}/blog-guide/Bubble.svg`;

const isDesktop = PlatformUtils.isDesktop();

const BlogGuideCard = ({
	post,
	blogPageType,
	city,
	rank,
	variant = 'dark',
}: BlogGuideCardProps) => {
	const intl = useIntlAdapter();
	const blogGuideCardRef = useRef(null);
	const [imageWidth, setImageWidth] = useState(
		BLOG_GUIDE_CARD_IMAGE_WIDTH.desk.default,
	);
	const [imageHeight, setImageHeight] = useState(
		BLOG_GUIDE_CARD_IMAGE_HEIGHT.desk.default,
	);
	const mapIconHeight = BLOG_GUIDE_CARD_MAP_IMAGE_HEIGHT;
	const mapIconWidth = BLOG_GUIDE_CARD_MAP_IMAGE_WIDTH;
	const showCityFeatures = blogPageType === BLOG_PAGE_TYPE.CITY;
	const heading = getBlogDetails({
		blogPageType,
		isHeading: true,
		city,
		post,
		intl,
	});
	const description = getBlogDetails({
		blogPageType,
		isHeading: false,
		city,
		post,
		intl,
	});
	const { imageUrl, url, title: postTitle } = post;
	const [isVisibilityTracked, setIsVisibilityTracked] = useState(false);
	const isOnScreen = useOnScreen({ ref: blogGuideCardRef });

	const handleClick = (e: ReactMouseEvent<HTMLDivElement, MouseEvent>) => {
		e.preventDefault();
		e.stopPropagation();
		trackEvent({
			eventName: ANALYTICS_EVENTS.BLOG_SECTION.BLOG_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.RANKING]: rank,
			[ANALYTICS_PROPERTIES.CARD_TITLE]: heading,
			[ANALYTICS_PROPERTIES.BLOG_CARD_TYPE]: 'Guide',
		});
		window.open(url);
	};

	const setImageDimensions = useCallback(() => {
		if (isDesktop) {
			setImageWidth(BLOG_GUIDE_CARD_IMAGE_WIDTH.desk.default);
			setImageHeight(BLOG_GUIDE_CARD_IMAGE_HEIGHT.desk.default);
		} else {
			setImageWidth(BLOG_GUIDE_CARD_IMAGE_WIDTH.mweb.default);
			setImageHeight(BLOG_GUIDE_CARD_IMAGE_HEIGHT.mweb.default);
		}
	}, [isDesktop]);

	useEffect(() => {
		if (!isVisibilityTracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.BLOG_SECTION.BLOG_CARD_VIEWED,
				[ANALYTICS_PROPERTIES.RANKING]: rank,
				[ANALYTICS_PROPERTIES.CARD_TITLE]: heading,
				[ANALYTICS_PROPERTIES.BLOG_CARD_TYPE]: 'Guide',
			});
			setIsVisibilityTracked(true);
		}
	}, [isOnScreen]);

	useEffect(() => {
		setImageDimensions();
	}, [setImageDimensions]);

	const isLightVariant = variant === 'light';
	return (
		<BlogGuideCardWrapper
			lightVariant={isLightVariant}
			ref={blogGuideCardRef}
			onClick={handleClick}
		>
			<BlogGuideCardImageContainer lightVariant={isLightVariant}>
				<Image
					src={imageUrl}
					alt=''
					width={imageWidth}
					height={imageHeight}
					className='guide-cover-image'
					layout={'fill'}
					density={2.1}
				/>
			</BlogGuideCardImageContainer>
			<BlogGuideCardContent
				className={isLightVariant ? 'light-card' : ''}
				$showCityFeatures={showCityFeatures}
			>
				<h2 className='heading'>{heading}</h2>
				<p className='description'>{description}</p>
				<Conditional if={!isLightVariant && showCityFeatures}>
					<>
						<hr className='separator' />
						<ul className='features-list'>
							{featuresList.map(
								({ icon, description }, index) => (
									<li className='feature-item' key={index}>
										<img
											className='info-icon'
											src={icon.url}
											alt=''
											aria-hidden='true'
										/>
										<p className='info-text'>
											{description}
										</p>
									</li>
								),
							)}
						</ul>
					</>
				</Conditional>
				<Conditional if={!isLightVariant}>
					<div className={buttonWrapper}>
						<Button
							as='anchor'
							href={url}
							target='_blank'
							size={'small'}
							variant={'primary'}
							btnType={'white'}
							state={'default'}
							overrideStyles={{
								root: getInspiredButtonStyles,
							}}
							primaryText={intl.t('GET_INSPIRED')}
							data-qa-marker={'get-inspired-button'}
							data-qa-id={'get-inspired-button'}
						/>
					</div>
				</Conditional>
			</BlogGuideCardContent>
			<Conditional if={!isLightVariant}>
				<BlogBgMapImageContainer>
					<Image
						src={mapIcon}
						alt=''
						width={mapIconWidth}
						height={mapIconHeight}
						className='map-img'
						density={2.1}
					/>
				</BlogBgMapImageContainer>
				<BlogBgBubbleImageContainer>
					<Image
						src={bubbleIcon}
						alt=''
						width={16}
						height={18}
						className='bubble'
						density={2.1}
					/>
				</BlogBgBubbleImageContainer>
			</Conditional>
		</BlogGuideCardWrapper>
	);
};

export default BlogGuideCard;
