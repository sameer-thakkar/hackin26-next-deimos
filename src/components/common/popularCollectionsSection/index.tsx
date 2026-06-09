import ExpandableSliderCard from 'Components/common/expandableCard';
import type { TPopularCollectionsCarouselProps } from 'Components/common/popularCollectionsSection/interface';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getCollectionCardById } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TCollection } from 'ReduxTypes/collection';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CATEGORY_SUBCATEGORY_PAGE,
} from 'Constants/analytics';

import ExpandableCarousel from '../expandableCardCarousel';

import {
	PopularCollectionCardContent,
	PopularCollectionCardPrice,
} from './popularCollectionCard';
import { getTopCollectionIds } from './utils';

const CAROUSEL_GAP_DESK = 24;

const PopularCollectionsSection = ({
	categoryId,
	subcategoryId,
	cityCode,
	collectionsIds,
}: TPopularCollectionsCarouselProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const intl = useIntlAdapter();

	const topCollections = useAppSelector(state => {
		const ids = getTopCollectionIds(state, {
			collectionsIds,
			subcategoryId,
			categoryId,
			cityCode,
		});
		return ids.map((collectionId: number) =>
			getCollectionCardById(state, collectionId),
		);
	});

	const trackCarouselMovement = (direction: 'Left' | 'Right') => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]: direction,
			[ANALYTICS_PROPERTIES.SECTION]:
				CATEGORY_SUBCATEGORY_PAGE.POPULAR_THINGS_TO_DO,
		});
	};

	const trackCardExpanded = (index: number, id: number, name: string) => {
		trackEvent({
			eventName: isDesktop
				? ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
						.COLLECTION_CARD_IMAGE_EXPANDED
				: ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
						.COLLECTION_CARD_DESCRIPTION_EXPANDED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Collection Card',
			[ANALYTICS_PROPERTIES.EXPANSION_TYPE]: isDesktop
				? 'Image & Description'
				: 'Description',
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			[ANALYTICS_PROPERTIES.SECTION]:
				CATEGORY_SUBCATEGORY_PAGE.POPULAR_THINGS_TO_DO,
		});
	};

	const trackCardClick = (id: number, name: string) => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
					.COLLECTION_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Collection Card',
			[ANALYTICS_PROPERTIES.EXPANSION_TYPE]: 'Image & Description',
			[ANALYTICS_PROPERTIES.SECTION]:
				CATEGORY_SUBCATEGORY_PAGE.POPULAR_THINGS_TO_DO,
		});
	};

	return (
		<ExpandableCarousel
			heading={intl.t('POPULAR_THINGS_TO_DO')}
			trackCarouselMovement={trackCarouselMovement}
			carouselGap={CAROUSEL_GAP_DESK}
		>
			{topCollections.map(
				(collectionItem: TCollection, index: number) => {
					const {
						startingPrice: { listingPrice, currency },
						language,
						cardMedia,
						subtext,
						videos,
						urlSlugs,
						urlSlug,
						id,
						name,
					} = collectionItem;
					return (
						<ExpandableSliderCard
							key={id}
							index={index}
							rank={index + 1}
							showRankTag={true}
							trackCardExpanded={() =>
								trackCardExpanded(index, id, name)
							}
							cardContentBody={ref => (
								<PopularCollectionCardContent
									collection={collectionItem}
									showPoiInfo={!subcategoryId}
									urlSlug={urlSlugs[language] || urlSlug}
									ref={ref}
								/>
							)}
							cardContentFooter={() => (
								<PopularCollectionCardPrice
									language={language}
									currency={currency}
									listingPrice={listingPrice}
								/>
							)}
							noDescription={!subtext}
							urlSlug={urlSlugs[language] || urlSlug}
							onClick={() => trackCardClick(id, name)}
							media={{
								image: cardMedia ?? {},
								video: videos[0] ?? null,
							}}
						/>
					);
				},
			)}
		</ExpandableCarousel>
	);
};

export default PopularCollectionsSection;
