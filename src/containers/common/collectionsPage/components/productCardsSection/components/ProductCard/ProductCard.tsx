import React, { memo, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import type { TProduct } from 'Zustand/entityTypes/product';

import { Button } from '@headout/eevee';
// Static: nested dynamic imports aren't preloaded by Next.js, causing a chunk waterfall
import { HorizontalProductCardMweb } from '@headout/espeon/components/HorizontalProductCard/HorizontalProductCardMweb';
import { HorizontalProductCardSkeleton } from '@headout/espeon/components/HorizontalProductCard/HorizontalProductCardSkeleton';
import type { TLanguages } from '@headout/espeon/constants/localisation';
import type { TProductCard } from '@headout/espeon/types';

import {
	DATA_SECTION_MAP,
	PRODUCT_CARD_EVENTS,
} from 'Containers/common/collectionsPage/components/productCardsSection/components/ProductCard/constants';
import { mainContentOverrideStyles } from 'Containers/common/collectionsPage/components/productCardsSection/components/ProductCard/styles';
import {
	getProductCardClickUrl,
	trackProductCardEvent,
} from 'Containers/common/collectionsPage/components/productCardsSection/components/ProductCard/utils';

import {
	getBasicStageFromFlowType,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { checkIsDexTGID } from 'Utils/dex/dexUtils';
import { getProductBoosterPresentation } from 'Utils/productBoostersUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TProductCardEvents, TProductCardProps } from './types';

const HorizontalProductCardDweb = dynamic(
	() =>
		import(
			/* webpackChunkName: 'HorizontalProductCardDweb' */ '@headout/espeon/components/HorizontalProductCard/HorizontalProductCardDweb'
		).then(mod => mod.HorizontalProductCardDweb),
	{
		loading: () => <HorizontalProductCardSkeleton />,
	},
);

export const ProductCard = memo(
	({
		product,
		index,
		isMobile,
		lang,
		currenciesMap,
		labels,
		highlightedProductId,
		disableRatingsLabel,
		onCardView,
		onCardClick,
		onMediaChange,
		onDescriptorsHover,
		onInfoClick,
		isMultiVariantComboProduct,
		isBot,
	}: TProductCardProps) => {
		const intl = useIntlAdapter();
		const router = useRouter();
		const position = index + 1;
		const clickUrl = getProductCardClickUrl({
			product,
		});

		const { boosterLabel, hasBooster, boosterVolume } = useMemo(
			() =>
				getProductBoosterPresentation(
					intl,
					product.guestCount,
					lang as TLanguages,
				),
			[product.guestCount, intl, lang],
		);

		const handleMoreInfo: React.MouseEventHandler<HTMLButtonElement> =
			useCallback(
				event => {
					event.stopPropagation();
					event.preventDefault();
					onInfoClick?.({
						productId: Number(product.id),
						position,
						hasBooster,
						boosterVolume,
					});
				},
				[onInfoClick, product.id, position, hasBooster, boosterVolume],
			);

		const generateBookingFlowUrl = useCallback((): string => {
			const stage = getBasicStageFromFlowType(product?.flowType || '');

			return getBookingFlowUrl({
				id: product.id,
				lang: lang,
				stage,
				flowType: product?.flowType,
			});
		}, [lang, product.id, product?.flowType]);

		const trackCardContentClicked = useCallback(
			(section: string) => {
				let eventType: TProductCardEvents | undefined;
				if (section === DATA_SECTION_MAP.details) {
					eventType = PRODUCT_CARD_EVENTS.MORE_DETAILS;
				} else if (section === DATA_SECTION_MAP['pricing-cta']) {
					eventType = PRODUCT_CARD_EVENTS.CHECK_AVAILABILITY;
				}

				if (!eventType) return;

				scheduleIdleTask(() =>
					trackProductCardEvent({
						eventType,
						productCardInfo: product,
						productCardPosition: position,
						lang,
						hasBooster,
						boosterVolume: boosterVolume,
					}),
				);
			},
			[product, position, lang, hasBooster, boosterVolume],
		);

		const mwebMoreDetailsCTA = useMemo(() => {
			const onClick: React.MouseEventHandler<
				HTMLButtonElement
			> = event => {
				event.stopPropagation();
				event.preventDefault();

				router.push({
					pathname: clickUrl,
					query: { scrollTo: intl.t('PP_HEADING_HIGHLIGHTS') },
				});
				trackCardContentClicked(DATA_SECTION_MAP.details);
			};

			return (
				<Button
					as='button'
					variant='tertiary'
					size='medium'
					onClick={onClick}
					primaryText={intl.t(
						'COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS',
					)}
				/>
			);
		}, [clickUrl, intl, router, trackCardContentClicked]);

		const mwebCheckAvailabilityCTA = useMemo(() => {
			const onClick: React.MouseEventHandler<
				HTMLButtonElement
			> = event => {
				event.stopPropagation();
				event.preventDefault();

				if (isMultiVariantComboProduct) {
					router.push({
						pathname: clickUrl,
						query: {
							scrollTo: intl.t('PP_HEADING_VARIANT_SECTION'),
						},
					});
				} else {
					const bookingFlowUrl = generateBookingFlowUrl();
					window.location.href = bookingFlowUrl;
				}

				trackCardContentClicked(DATA_SECTION_MAP['pricing-cta']);
			};

			return (
				<Button
					as='button'
					primaryText={intl.t('CBB_CHECK_AVAIL')}
					onClick={onClick}
				/>
			);
		}, [
			clickUrl,
			generateBookingFlowUrl,
			intl,
			isMultiVariantComboProduct,
			router,
			trackCardContentClicked,
		]);

		// Desktop navigation (new product flow)
		const handleDesktopNavigation = useCallback(
			(event: React.MouseEvent<HTMLButtonElement>) => {
				event.stopPropagation();
				event.preventDefault();

				const sectionElement = (event.target as HTMLElement).closest(
					'[data-section]',
				);
				const dataSectionValue =
					sectionElement?.getAttribute('data-section');

				if (dataSectionValue && dataSectionValue in DATA_SECTION_MAP) {
					const section =
						DATA_SECTION_MAP[
							dataSectionValue as keyof typeof DATA_SECTION_MAP
						];
					trackCardContentClicked(section);
				}

				let finalUrl;

				if (isMultiVariantComboProduct) {
					finalUrl = `${clickUrl}?scrollTo=${intl.t(
						'PP_HEADING_VARIANT_SECTION',
					)}`;
				} else {
					finalUrl = generateBookingFlowUrl();
				}

				window.open(finalUrl, '_blank');
			},
			[
				clickUrl,
				generateBookingFlowUrl,
				intl,
				isMultiVariantComboProduct,
				trackCardContentClicked,
			],
		);

		const handleHighlightsClick = useCallback(() => {
			// Navigate to product page and scroll to highlights section
			const urlWithScroll = `${clickUrl}?scrollTo=${intl.t(
				'PP_HEADING_HIGHLIGHTS',
			)}`;
			window.open(urlWithScroll, '_blank');

			// Track as MORE_DETAILS event
			trackCardContentClicked(DATA_SECTION_MAP.details);
		}, [clickUrl, intl, trackCardContentClicked]);

		const productWithPosition = useMemo(
			() => ({ ...product, position }),
			[product, position],
		);

		const handleCardView = useCallback(
			() => onCardView(productWithPosition),
			[onCardView, productWithPosition],
		);

		const handleCardClick = useCallback(
			() => onCardClick(productWithPosition),
			[onCardClick, productWithPosition],
		);

		const handleMediaChangeWrapped = useCallback(
			(espeonProduct: TProductCard, mediaIndex: number) =>
				onMediaChange(espeonProduct as TProduct, mediaIndex),
			[onMediaChange],
		);

		const handleDescriptorsHoverWrapped = useCallback(
			(_: TProductCard, descriptorsLength: number) =>
				onDescriptorsHover(descriptorsLength),
			[onDescriptorsHover],
		);

		const trackingContext = useMemo(
			() => ({
				onCardView: handleCardView,
				onCardClick: handleCardClick,
				onMediaChange: handleMediaChangeWrapped,
				onDescriptorsHover: handleDescriptorsHoverWrapped,
			}),
			[
				handleCardView,
				handleCardClick,
				handleMediaChangeWrapped,
				handleDescriptorsHoverWrapped,
			],
		);

		const commonProps = useMemo(
			() => ({
				tour: product,
				productUrl: clickUrl,
				lang: lang as string,
				currenciesMap,
				productCardPosition: position,
				labels,
				trackingContext,
				aiGuideBoosterText: checkIsDexTGID(product.id)
					? intl.t('DEX_AUDIOGUIDE.AI_GUIDE_BOOSTER_TEXT')
					: null,
				isPinnedCard:
					highlightedProductId && product.id === highlightedProductId,
				disableRatingsLabel,
				productBoosterText: boosterLabel,
				onMoreInfoClick: onInfoClick ? handleMoreInfo : undefined,
				enableTitleLink: isBot,
			}),
			[
				product,
				clickUrl,
				lang,
				currenciesMap,
				position,
				labels,
				trackingContext,
				highlightedProductId,
				disableRatingsLabel,
				boosterLabel,
				onInfoClick,
				handleMoreInfo,
				isBot,
				intl,
			],
		);

		const mwebCtaComponents = useMemo(
			() => [mwebCheckAvailabilityCTA, mwebMoreDetailsCTA],
			[mwebCheckAvailabilityCTA, mwebMoreDetailsCTA],
		);

		if (isMobile) {
			return (
				<HorizontalProductCardMweb
					{...commonProps}
					ctas={mwebCtaComponents}
					isCardClickable={false}
					overrideStyles={{
						mainContent: mainContentOverrideStyles,
					}}
				/>
			);
		}

		return (
			<HorizontalProductCardDweb
				{...commonProps}
				onCtaClick={handleDesktopNavigation}
				onHighlightsClick={handleHighlightsClick}
			/>
		);
	},
);

ProductCard.displayName = 'ProductCard';
