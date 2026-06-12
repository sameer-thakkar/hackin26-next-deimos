import { useCallback, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';

import { Icon } from '@headout/eevee';
import { ItemCarouselSection } from '@headout/espeon/components/ItemCarouselSection';
import {
	ProductCard,
	ProductCardLoader,
} from '@headout/espeon/components/ProductCard';

import {
	SEARCH_CAROUSEL_PRODUCT_SLIDES_DESKTOP,
	SEARCH_CAROUSEL_SKELETON_COUNT,
	SEARCH_CAROUSEL_SLIDES_MOBILE,
	SEARCH_PRODUCT_CARD_WIDTH_DESKTOP,
	SEARCH_PRODUCT_CARD_WIDTH_MOBILE,
	SRP_CAROUSEL_SCROLL_DEBOUNCE_MS,
	SRP_ZONE,
} from 'Containers/common/searchPageV2/constants';
import { useSearchV2Analytics } from 'Containers/common/searchPageV2/hooks';
import type { TSearchProductCarouselZoneProps } from 'Containers/common/searchPageV2/types';
import { mapProductToGridItem } from 'Containers/common/searchPageV2/utils';

import { APP_ROUTES } from 'Utils/app/constants';
import { debounce } from 'Utils/gen';
import { openLink } from 'Utils/navigationUtils';
import { getIntlProductCardLabels } from 'Utils/productCardIntlUtils';
import { getCurrenciesMap, getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { carouselOverrideStyles } from './styles';

export const SearchProductCarouselZone = ({
	isMobile,
	query,
	contextCityCode,
	cityDisplayName,
	products,
	isLoading,
}: TSearchProductCarouselZoneProps) => {
	const intl = useIntlAdapter();

	const lang = useSelector(getCurrentLanguageCode);
	const currenciesMap = useSelector(getCurrenciesMap);
	const currencyList = useMemo(
		() => (currenciesMap ? Object.values(currenciesMap) : []),
		[currenciesMap],
	);
	const productCardLabels = useMemo(
		() =>
			getIntlProductCardLabels(intl, {
				includePriceVariesByGroupSize: true,
			}),
		[intl],
	);
	const {
		trackProductCardClicked,
		trackSeeAllClicked,
		trackProductCarouselScrolled,
	} = useSearchV2Analytics({ query, cityContext: contextCityCode });

	const handleCarouselScroll = useMemo(
		() =>
			debounce(
				trackProductCarouselScrolled,
				SRP_CAROUSEL_SCROLL_DEBOUNCE_MS,
			),
		[trackProductCarouselScrolled],
	);
	useEffect(
		() => () => handleCarouselScroll.cancel(),
		[handleCarouselScroll],
	);

	const showSkeleton = isLoading && products.length === 0;
	const showItems = products.length > 0;

	const items = useMemo(() => {
		if (showSkeleton) {
			return Array.from(
				{ length: SEARCH_CAROUSEL_SKELETON_COUNT },
				(_, i) => <ProductCardLoader key={`loader-${i}`} />,
			);
		}
		return products.map((p, index) => {
			const productInfo = mapProductToGridItem({
				product: p,
				index,
				currentCityCode: contextCityCode ?? '',
				isMobile,
				searchMode: 'worldwide',
				onClick: (product, productIndex) =>
					trackProductCardClicked({
						product,
						index: productIndex,
						zone: SRP_ZONE.WORLDWIDE_CAROUSEL,
					}),
				productCardType: 'regular',
			});
			return (
				<ProductCard
					key={p.id}
					{...productInfo}
					lang={lang}
					labels={productCardLabels}
					currencyList={currencyList}
					productCardPosition={index + 1}
					variant={{ consumer: 'mbGridLayoutProductCard' }}
					enableHoverHighlight={false}
				/>
			);
		});
	}, [
		showSkeleton,
		products,
		contextCityCode,
		lang,
		productCardLabels,
		currencyList,
		isMobile,
		trackProductCardClicked,
	]);

	const handleSeeAllClick = useCallback(() => {
		trackSeeAllClicked();
		openLink(
			`${APP_ROUTES.SEARCH}?q=${encodeURIComponent(query)}`,
			isMobile,
		);
	}, [trackSeeAllClicked, query, isMobile]);

	if ((!showSkeleton && !showItems) || !cityDisplayName) return null;

	const sectionTitle = intl.t(
		'SEARCH_LIST_PAGE.SIMILAR_RESULTS_BEYOND_CITY',
		{
			city: cityDisplayName,
		},
	);

	return (
		<ItemCarouselSection
			sectionTitle={sectionTitle}
			sectionTitleAs='h2'
			items={items}
			{...(isMobile && {
				seeAllLinkOverrideProps: {
					size: 'medium',
					underline: false,
					trailingIcon: <Icon iconName='ChevronRight' width={14} />,
				},
			})}
			trackingContext={{ onSlideChange: handleCarouselScroll }}
			slidesToShow={
				isMobile
					? SEARCH_CAROUSEL_SLIDES_MOBILE
					: SEARCH_CAROUSEL_PRODUCT_SLIDES_DESKTOP
			}
			slidesToScrollBy={
				isMobile ? 1 : SEARCH_CAROUSEL_PRODUCT_SLIDES_DESKTOP
			}
			slideWidth={
				isMobile
					? SEARCH_PRODUCT_CARD_WIDTH_MOBILE
					: SEARCH_PRODUCT_CARD_WIDTH_DESKTOP
			}
			showScrollArrows={
				!isMobile &&
				items.length > SEARCH_CAROUSEL_PRODUCT_SLIDES_DESKTOP
			}
			{...(isMobile && { scrollEdgeInset: '16px' })}
			showSeeAll
			onSeeAllClick={handleSeeAllClick}
			overrideStyles={carouselOverrideStyles}
			labels={{ seeAll: intl.t('SEE_ALL') }}
		/>
	);
};
