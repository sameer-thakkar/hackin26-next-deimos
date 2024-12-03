import React, { useEffect, useRef } from 'react';

import Image from 'Components/common/image';

import MapWithPointer from 'Assets/svg/mapWithPointer';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import {
	blogItem,
	container,
	heading,
	horizontalScroll,
	mapIllustration,
} from './styles';
import type { TTravelGuidesBlogProps } from './types';

const TravelGuidesBlog = ({
	items,
	index,
	cityDisplayName,
}: TTravelGuidesBlogProps) => {
	const isSingleBlog = items.length === 1;

	const blogItemStyles = blogItem(isSingleBlog ? { item: 'single' } : {});

	const width = isSingleBlog ? 169 : 247;
	const height = isSingleBlog ? 100 : 155;

	const sectionRef = useRef<HTMLDivElement | null>(null);
	const isOnScreen = useOnScreen({
		ref: sectionRef,
		options: {
			threshold: 0.5,
		},
	});
	useEffect(() => {
		if (isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.VERTICAL_LIST_INSERT_VIEWED,
				[ANALYTICS_PROPERTIES.SECTION]: 'Travel guides for city',
				[ANALYTICS_PROPERTIES.RANKING]: Math.floor(index / 4),
				[ANALYTICS_PROPERTIES.INSERT_TYPE]: 'Blogs',
			});
		}
	}, [isOnScreen, index]);

	return (
		<div ref={sectionRef} className={container}>
			<h2 className={heading}>
				{strings.formatString(
					strings.EXPLORE_CITY_LIKE_LOCAL,
					cityDisplayName,
				)}
			</h2>
			<div className={mapIllustration}>
				<MapWithPointer />
			</div>
			<div className={horizontalScroll}>
				{items.map(
					(
						{ image: { url, alt }, title, subText, url: blogUrl },
						index,
					) => (
						<a
							key={index}
							className={blogItemStyles.container}
							href={blogUrl}
							target='_blank'
							rel='noopener noreferrer'
						>
							<div className={blogItemStyles.image}>
								<Image
									src={url}
									alt={alt}
									height={height}
									width={width}
								/>
							</div>
							<div className={blogItemStyles.textContainer}>
								<h3 className={blogItemStyles.title}>
									{title}
								</h3>
								<p className={blogItemStyles.subtext}>
									{subText}
								</p>
							</div>
						</a>
					),
				)}
			</div>
		</div>
	);
};

export default TravelGuidesBlog;
