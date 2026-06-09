import { useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/router';

import { Box, Button, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { EImageFetchPriority } from '@headout/espeon/components/common/Image';
import {
	VerticalProductCard,
	VerticalProductCardShimmer,
} from '@headout/espeon/components/VerticalProductCard';
import { getLanguage } from '@headout/espeon/constants/localisation';
import type { TProductCard } from '@headout/espeon/types';

import type { TTopShowsProps } from 'Containers/common/entertainmentCollectionPage/components/topShows/types';
import {
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_CARDS_TO_FETCH,
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_CARD_SCROLL_OFFSET,
	QAID_TOP_SHOWS_SHOW_MORE_BUTTON,
} from 'Containers/common/entertainmentCollectionPage/constants';

import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { smoothScrollToElement } from 'Utils/scrollUtils';
import { getCurrenciesMap, isBot } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';

import { useTopShows } from './hooks/useTopShows';
import {
	topShowsStylesRecipe,
	verticalProductCardPosterOverrideStyles,
	verticalProductCardRootOverrideStyles,
} from './styles';

export const TopShows = ({
	collectionId,
	sectionMetadata,
	lang,
	isMobile,
	rank,
	sectionId,
}: TTopShowsProps) => {
	const intl = useIntlAdapter();
	const router = useRouter();
	const isUser = useAppSelector(state => !isBot(state));
	const currenciesMap = useAppSelector(state => getCurrenciesMap(state));
	const containerRef = useRef<HTMLDivElement | null>(null);
	const isFirstView = useOnScreen({
		ref: containerRef,
		disconnectAfterOneIntersection: true,
	});
	const {
		productCardsData,
		isFetching,
		fetchMoreProducts,
		canFetchMore,
		remainingProductsCount,
		scrollToProductId,
		limit,
		offset,
		enableScrollTo,
	} = useTopShows({
		collectionId,
		sectionMetadata,
		isMobile,
		isBot: !isUser,
	});
	const { displayName: title } = sectionMetadata;

	const noOfCardsToFetch =
		ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_CARDS_TO_FETCH[
			isMobile ? 'mweb' : 'dweb'
		];

	const ShimmerCards = useMemo(
		() =>
			Array.from({ length: noOfCardsToFetch }, (_, index) => (
				<VerticalProductCardShimmer
					key={`vertical-top-shows-shimmer-${index}`}
				/>
			)),
		[noOfCardsToFetch],
	);

	const handleProductCardClick = ({ urlSlug }: TProductCard) => {
		if (!urlSlug) return;

		if (!isMobile) {
			window.open(urlSlug, '_blank');
		} else {
			router.push(urlSlug);
		}
	};

	useEffect(() => {
		if (scrollToProductId && !isFetching && enableScrollTo) {
			const productCard = document.getElementById(
				`vertical-top-shows-productCard-${scrollToProductId}`,
			);
			if (productCard) {
				smoothScrollToElement(
					productCard,
					ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_CARD_SCROLL_OFFSET[
						isMobile ? 'mweb' : 'dweb'
					],
				);
			}
		}
	}, [scrollToProductId, isFetching, enableScrollTo, isMobile]);

	useEffect(() => {
		if (!isFirstView) return;

		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.TOP_SHOWS,
			[ANALYTICS_PROPERTIES.RANKING]: rank,
		});
	}, [isFirstView, rank]);

	const hasProducts = productCardsData.length > 0;
	const buttonAdditionalProps: any = isUser
		? {
				as: 'button',
				onClick: fetchMoreProducts,
		  }
		: {
				as: 'anchor',
				href: `/collection/${collectionId}?limit=${limit}&offset=${offset}`,
		  };

	const styles = topShowsStylesRecipe();

	const pricingLabels = useMemo(() => {
		return {
			from: intl.t('FROM'),
			offPercentage: intl.t('HOHO.OFF_PERCENT'),
			cashbackText: intl.t('GET_CASHBACK'),
			priceVariesByGroupSize: intl.t('PRICE_VARIES_BY_GROUP_SIZE'),
		};
	}, [intl]);
	const labels = useMemo(() => {
		return {
			NEW: intl.t('CMN_NEW'),
			OPENING_ON: intl.t('ENTERTAINMENT_COLLECTIONS.OPENING_ON'),
		};
	}, [intl]);

	return (
		<Box className={styles.root} id={sectionId}>
			<Text
				as='h3'
				textStyle={isMobile ? 'heading.regular' : 'display.xs'}
				color='semantic.text.grey.2'
			>
				{title}
			</Text>
			<Box className={styles.productGrid}>
				<Conditional if={hasProducts}>
					{productCardsData?.map((productCard, index) => (
						<VerticalProductCard
							key={`vertical-top-shows-productCard-${productCard.id}`}
							product={productCard}
							lang={getLanguage(lang)}
							imagePriority={
								index <= 1 && isMobile
									? EImageFetchPriority.High
									: EImageFetchPriority.Low
							}
							pricingLabels={pricingLabels}
							isMobile={isMobile}
							domId={`vertical-top-shows-productCard-${productCard.id}`}
							labels={labels}
							currenciesMap={currenciesMap}
							overrideStyles={{
								root: verticalProductCardRootOverrideStyles,
								poster: verticalProductCardPosterOverrideStyles,
							}}
							onClick={handleProductCardClick}
						/>
					))}
				</Conditional>
				<Conditional if={isFetching}>{ShimmerCards}</Conditional>
			</Box>
			<Conditional if={canFetchMore && hasProducts}>
				<Box className={styles.fetchMoreCTAContainer}>
					<Button
						btnType='black'
						variant='secondary'
						size='medium'
						primaryText={intl.formatMessage(
							'ENTERTAINMENT_COLLECTIONS.SEE_MORE_CTA_LABEL',
							remainingProductsCount,
						)}
						state={isFetching ? 'loading' : 'default'}
						width={isMobile ? '100%' : 266}
						data-qa-marker={QAID_TOP_SHOWS_SHOW_MORE_BUTTON}
						{...buttonAdditionalProps}
					/>
				</Box>
			</Conditional>
		</Box>
	);
};
