import React, { useMemo } from 'react';

import { Box } from '@headout/eevee';
import { HorizontalProductCardSkeleton } from '@headout/espeon/components/HorizontalProductCard/HorizontalProductCardSkeleton';

import { productCardSectionStyles } from 'Containers/common/collectionsPage/components/productCardsSection/styles';

import LazyComponent from 'Components/common/lazyComponent';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ProductCard } from './components/ProductCard';
import { useProductCardData } from './hooks/useProductCardData';
import { useProductCardTracking } from './hooks/useProductCardTracking';
import { EAGER_CARD_COUNT, getProductCardLabels } from './constants';
import type { TProductCardsSectionProps } from './types';

export const ProductCardsSection = ({
	collectionId,
	isMobile = false,
	highlightedProductId,
	disableRatingsLabel = false,
	availabilityFilter = 'all',
	onInfoClick,
	onAvailableFiltersChange,
	isBot,
}: TProductCardsSectionProps) => {
	const intl = useIntlAdapter();
	// Get all product data, selectors, and loading states
	const { currenciesMap, lang, productObjects, isLoading, error } =
		useProductCardData({
			collectionId,
			availabilityFilter,
			highlightedProductId,
			onAvailableFiltersChange,
		});

	// Tracking handlers
	const {
		handleCardView,
		handleCardClick,
		handleMediaChange,
		handleDescriptorsHover,
	} = useProductCardTracking({
		lang,
	});

	const labels = useMemo(() => getProductCardLabels(intl), [intl]);

	const styles = useMemo(() => productCardSectionStyles(), []);

	if (error) {
		return null;
	}

	if (isLoading) {
		return (
			<Box as='section' className={styles.root}>
				<Box className={styles.productCardsContainer}>
					{Array.from({ length: 4 }).map((_, index) => (
						<HorizontalProductCardSkeleton
							key={`skeleton-${index}`}
							isMobile={isMobile}
						/>
					))}
				</Box>
			</Box>
		);
	}

	if (!productObjects || productObjects.length === 0) {
		return null;
	}

	return (
		<Box as='section' className={styles.root}>
			<Box className={styles.productCardsContainer}>
				{productObjects.map((product, index) => {
					const isMultiVariantComboProduct = Boolean(
						product.multiVariant && product.combo,
					);

					const card = (
						<ProductCard
							key={product.id}
							product={product}
							index={index}
							isMobile={isMobile}
							lang={lang}
							currenciesMap={currenciesMap}
							labels={labels}
							collectionId={collectionId}
							highlightedProductId={highlightedProductId}
							disableRatingsLabel={disableRatingsLabel}
							onCardView={handleCardView}
							onCardClick={handleCardClick}
							onMediaChange={handleMediaChange}
							onDescriptorsHover={handleDescriptorsHover}
							onInfoClick={onInfoClick}
							isMultiVariantComboProduct={
								isMultiVariantComboProduct
							}
							isBot={isBot}
						/>
					);

					if (index < EAGER_CARD_COUNT) {
						return card;
					}

					return (
						<LazyComponent key={product.id}>{card}</LazyComponent>
					);
				})}
			</Box>
		</Box>
	);
};
