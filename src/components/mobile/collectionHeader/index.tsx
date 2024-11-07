import React, { useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';

import { Text } from '@headout/eevee';
import {
	CollectionHeaderCarousel,
	Conditional,
	JumpLinks,
} from '@headout/espeon/components';
import { css } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';
import { getCitiesMap } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { collectionHeaderMobileRecipe } from './styles';
import { TCollectionHeaderMobileProps } from './types';

const CollectionHeaderMobile = (props: TCollectionHeaderMobileProps) => {
	const citiesMap = useSelector(state => getCitiesMap(state));

	const isFirstEvent = useRef(true);

	const onSlideChanged = useCallback(
		(params: {
			currentIndex: number;
			previousIndex: number;
			direction: 'next' | 'previous';
			source: 'manual' | 'autoplay';
		}) => {
			const { direction, source } = params;

			if (isFirstEvent.current) {
				isFirstEvent.current = false;
				return;
			}

			if (source === 'autoplay') return;

			trackEvent({
				eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
				[ANALYTICS_PROPERTIES.SECTION]: 'Banner Media Navigation',
				[ANALYTICS_PROPERTIES.DIRECTION]:
					direction === 'next' ? 'Next' : 'Previous',
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]: 'User',
			});
		},
		[],
	);

	if (!props.collectionsInfo) {
		return null;
	}

	const {
		collectionsInfo: { cityCode, destination, displayName },
		collectionBannerMedia: { images },
		items,
	} = props;

	const sourceCity = citiesMap?.[cityCode!];
	const hasMediaForCarousel = !!(images.length > 0);

	const styles = collectionHeaderMobileRecipe.raw();

	return (
		<>
			<div className={css(styles.root)}>
				<Text as='h1' className={css(styles.header)}>
					{strings.DAY_TRIPS.BANNER.TITLE_PREFIX}{' '}
					<Text
						style={{
							backgroundClip: 'text',
							WebkitBackgroundClip: 'text',
						}}
						as='span'
					>
						{sourceCity?.displayName && destination?.displayName
							? strings.formatString(
									strings.DAY_TRIPS.BANNER.TITLE,
									sourceCity?.displayName,
									destination?.displayName,
							  )
							: displayName}{' '}
					</Text>
					{strings.DAY_TRIPS.BANNER.TITLE_POSTFIX}
				</Text>
				<Text as='p' className={css(styles.subtext)}>
					{strings.DAY_TRIPS.BANNER.SUBTEXT}
				</Text>
				<Conditional if={hasMediaForCarousel}>
					<div className={css(styles.carouselContainer)}>
						<div className={css(styles.carouselPositioner)}>
							<CollectionHeaderCarousel
								images={
									images.length === 2
										? images.slice(0, 1)
										: images
								}
								defaultActiveIndex={images.length > 2 ? 1 : 0}
								// video={video}
								isMobile
								loop={false}
								onSlideChanged={onSlideChanged}
							/>
						</div>
					</div>
				</Conditional>
				<JumpLinks
					isDesktop={false}
					className={css(styles.jumpLinks)}
					items={items}
					trackEvent={trackEvent}
				/>
			</div>
		</>
	);
};

export default CollectionHeaderMobile;
