import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';

import {
	CollectionBasicInfoCard,
	CollectionBasicInfoCardSkeleton,
} from '@headout/espeon/components/CollectionBasicInfoCard';
import { ItemCarouselSection } from '@headout/espeon/components/ItemCarouselSection';

import {
	SEARCH_CAROUSEL_COLLECTION_SLIDES_DESKTOP,
	SEARCH_CAROUSEL_SKELETON_COUNT,
	SEARCH_CAROUSEL_SLIDES_MOBILE,
	SEARCH_COLLECTION_CARD_WIDTH_DESKTOP,
	SEARCH_COLLECTION_CARD_WIDTH_MOBILE,
	SRP_CAROUSEL_SCROLL_DEBOUNCE_MS,
	SRP_ZONE,
} from 'Containers/common/searchPageV2/constants';
import { useSearchV2Analytics } from 'Containers/common/searchPageV2/hooks';
import type { TSearchCollectionsCarouselZoneProps } from 'Containers/common/searchPageV2/types';

import { debounce } from 'Utils/gen';
import { openLink } from 'Utils/navigationUtils';
import {
	getCurrenciesMap,
	getCurrentLanguageCode,
	isBot,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { carouselOverrideStyles } from './styles';

export const SearchCollectionsCarouselZone = ({
	isMobile,
	query,
	contextCityCode,
	collections,
	isLoading,
}: TSearchCollectionsCarouselZoneProps) => {
	const intl = useIntlAdapter();

	const lang = useSelector(getCurrentLanguageCode);
	const currenciesMap = useSelector(getCurrenciesMap);
	const currencyList = useMemo(
		() => (currenciesMap ? Object.values(currenciesMap) : []),
		[currenciesMap],
	);
	const isBotRequest = useSelector(isBot);

	const { trackCollectionCardClicked, trackCollectionCarouselScrolled } =
		useSearchV2Analytics({ query, cityContext: contextCityCode });

	const handleCarouselScroll = useMemo(
		() =>
			debounce(
				trackCollectionCarouselScrolled,
				SRP_CAROUSEL_SCROLL_DEBOUNCE_MS,
			),
		[trackCollectionCarouselScrolled],
	);
	useEffect(
		() => () => handleCarouselScroll.cancel(),
		[handleCarouselScroll],
	);

	const showSkeleton = isLoading && collections.length === 0;
	const showItems = collections.length > 0;

	const items = useMemo(() => {
		if (showSkeleton) {
			return Array.from(
				{ length: SEARCH_CAROUSEL_SKELETON_COUNT },
				(_, i) => (
					<CollectionBasicInfoCardSkeleton key={`loader-${i}`} />
				),
			);
		}
		return collections.map((c, index) => (
			<CollectionBasicInfoCard
				key={c.id}
				collection={c}
				currencyList={currencyList}
				lang={lang}
				pricePrefix={intl.t('FROM')}
				showRating
				isMobile={isMobile}
				l2Booster={c.primaryCity?.displayName}
				isBot={isBotRequest}
				priceBlock='block'
				pricingLabels={{
					from: intl.t('FROM'),
				}}
				priceBlockVariant={{
					consumer: 'verticalProductCard',
				}}
				onClick={({ collectionUrl }) => {
					trackCollectionCardClicked({
						collection: c,
						index,
						zone: SRP_ZONE.COLLECTIONS_CAROUSEL,
					});
					if (collectionUrl) openLink(collectionUrl, isMobile);
				}}
			/>
		));
	}, [
		showSkeleton,
		collections,
		currencyList,
		lang,
		intl,
		isMobile,
		isBotRequest,
		trackCollectionCardClicked,
	]);

	if (!showSkeleton && !showItems) return null;

	return (
		<ItemCarouselSection
			sectionTitle={intl.t(
				'SEARCH_LIST_PAGE.RELATED_COLLECTIONS_WORLDWIDE',
			)}
			sectionTitleAs='h2'
			items={items}
			trackingContext={{ onSlideChange: handleCarouselScroll }}
			{...(isMobile && { scrollEdgeInset: '16px' })}
			isMobile={isMobile}
			slidesToShow={
				isMobile
					? SEARCH_CAROUSEL_SLIDES_MOBILE
					: SEARCH_CAROUSEL_COLLECTION_SLIDES_DESKTOP
			}
			slidesToScrollBy={
				isMobile ? 1 : SEARCH_CAROUSEL_COLLECTION_SLIDES_DESKTOP
			}
			slideWidth={
				isMobile
					? SEARCH_COLLECTION_CARD_WIDTH_MOBILE
					: SEARCH_COLLECTION_CARD_WIDTH_DESKTOP
			}
			showScrollArrows={
				!isMobile &&
				items.length > SEARCH_CAROUSEL_COLLECTION_SLIDES_DESKTOP
			}
			showSeeAll={false}
			labels={{ seeAll: intl.t('SEE_ALL') }}
			overrideStyles={carouselOverrideStyles(items.length < 2)}
		/>
	);
};
