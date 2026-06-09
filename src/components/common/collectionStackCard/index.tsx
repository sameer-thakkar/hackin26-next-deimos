import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import type { TCollectionStackCardProps } from 'Components/common/collectionStackCard/interface';
import { StyledCollectionStackCard } from 'Components/common/collectionStackCard/styles';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import Video from 'Components/common/video';

import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getLocalisedPrice } from 'Utils/currencyUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

const CollectionStackCard = ({
	collection,
	additionalDataEventProperties,
	rank,
}: TCollectionStackCardProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const IMAGE_HEIGHT = isDesktop ? 356 : 322;
	const IMAGE_WIDTH = isDesktop ? 282 : 270;
	const cardRef = useRef<HTMLAnchorElement>(null);
	const isOnScreen = useOnScreen({
		ref: cardRef,
		options: {
			threshold: isDesktop ? 0.9 : 0.6,
		},
	});

	const [shouldPlayVideo, setShouldPlayVideo] = useState(false);

	useEffect(() => {
		if (!isDesktop && videos?.length) {
			setShouldPlayVideo(isOnScreen);
		}

		if (!isDesktop && isOnScreen) {
			trackCardExpanded();
		}
	}, [isOnScreen, isDesktop]);

	const {
		startingPrice: { listingPrice, currency },
		language,
		cardMedia: { url: cardImageUrl, metadata },
		displayName,
		subtext,
		urlSlug,
		videos,
		id,
		name,
	} = collection;

	const { altText: cardImageAltText } = metadata ?? { altText: '' };

	const currencyObj = useAppSelector(
		state => getCurrenciesMap(state)[currency],
	);

	const handleCardMouseEnter = () => {
		if (videos?.[0]) {
			setShouldPlayVideo(true);
		}

		trackCardExpanded();
	};

	const handleCardMouseLeave = () => {
		setShouldPlayVideo(false);
	};

	const trackCardExpanded = () => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
					.COLLECTION_CARD_DESCRIPTION_EXPANDED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Collection Card',
			[ANALYTICS_PROPERTIES.EXPANSION_TYPE]: 'Description',
			[ANALYTICS_PROPERTIES.RANKING]: rank,
			...additionalDataEventProperties,
		});
	};

	return (
		<Link prefetch={false} href={urlSlug} passHref legacyBehavior>
			<StyledCollectionStackCard
				ref={cardRef}
				as={'a'}
				$isInView={isDesktop || (!isDesktop && isOnScreen)}
				onMouseEnter={handleCardMouseEnter}
				onMouseLeave={handleCardMouseLeave}
			>
				<div className='stack'>
					<div className='stack-card-1'></div>
					<div className='stack-card-2'></div>
				</div>
				<div className='main-card'>
					<Conditional if={!shouldPlayVideo}>
						<div className='image-container'>
							<Image
								src={cardImageUrl}
								alt={cardImageAltText!}
								height={IMAGE_HEIGHT}
								width={IMAGE_WIDTH}
								useEmptyPlaceholder
								density={2.1}
							/>
						</div>
					</Conditional>
					<Conditional if={shouldPlayVideo}>
						<div className='video-container'>
							<Video
								url={videos[0]?.url}
								isBanner
								isMuted
								shouldAutoPlay
								width={IMAGE_WIDTH}
								height={IMAGE_HEIGHT}
								fallbackImage={{
									url: cardImageUrl,
									altText: cardImageAltText,
								}}
							/>
						</div>
					</Conditional>
					<div className='content-container'>
						<LH3 className='card-heading'>{displayName}</LH3>
						<Conditional if={subtext}>
							<LP className='card-description'>{subtext}</LP>
						</Conditional>
						<LP className='card-pricing'>
							{getLocalisedPrice(
								listingPrice,
								currencyObj,
								language,
							)}
						</LP>
					</div>
				</div>
			</StyledCollectionStackCard>
		</Link>
	);
};

export default CollectionStackCard;
