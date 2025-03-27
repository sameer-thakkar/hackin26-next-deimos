import React, { useCallback, useRef } from 'react';

import { Text } from '@headout/eevee';
import { CollectionHeaderCarousel } from '@headout/espeon/components/CollectionHeaderCarousel';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { JumpLinks } from '@headout/espeon/components/JumpLinks';
import { css } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { collectionHeaderMobileRecipe } from './styles';
import type { TCollectionHeaderMobileProps } from './types';

const CollectionHeaderMobile = (props: TCollectionHeaderMobileProps) => {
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
		collectionsInfo: { pageTitle },
		collectionBannerMedia: { images = [] } = {},
		items,
	} = props;

	const hasMediaForCarousel = !!(images.length > 0);

	const styles = collectionHeaderMobileRecipe.raw();

	return (
		<>
			<div
				data-qa-marker='qaid-collection-header-container'
				className={css(styles.root)}
			>
				<Text as='h1' className={css(styles.header)}>
					{pageTitle}
				</Text>
				<Text as='p' className={css(styles.subtext)}>
					{strings.DAY_TRIPS.BANNER.SUBTEXT}
				</Text>
				<Conditional if={hasMediaForCarousel}>
					<div
						data-qa-marker='qaid-collection-header-carousel'
						className={css(styles.carouselContainer)}
					>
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
