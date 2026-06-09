import { useMemo, useRef } from 'react';
import Marquee from 'react-light-marquee';
import type { MediaType, TMedia } from 'Zustand/entityTypes/generics';
import type { TProduct } from 'Zustand/entityTypes/product';
import { shallow } from 'zustand/shallow';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Text } from '@headout/eevee';
import { PageSection } from '@headout/espeon/components/common/PageSection';
import { EMediaType } from '@headout/espeon/constants/media';

import { getProductListParamKey } from 'Containers/mobile/cityPage/utils';

import RenderOneOf from 'Components/common/renderOneOf';

import StarIcon from 'Assets/svg/starIcon';

import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { getProductListDataByCityCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { GLOBAL_CITY_CODE, PRODUCT_CARD_TYPE } from 'Constants/constants';

import MiniVerticalCard from '../miniProductCard/verticalCard';

import {
	pageSectionContentOverrideStyles,
	pageSectionRootOverrideStyles,
	sectionStyles,
} from './styles';
import { TopOffersSectionLoader } from './topOffersSectionLoader';
import type { TTopOffersProps } from './types';

const TopOffers = ({
	onScrollIntoView,
	entityType,
	entityId,
	sortType,
	filterType,
	sectionTitle,
}: TTopOffersProps) => {
	const intl = useIntlAdapter();
	const offerLabels = [
		intl.t('SAVE_AT_LEAST_10'),
		intl.t('TOP_OFFERS'),
		intl.t('GUARANTEED_SAVINGS'),
	];
	const styles = sectionStyles();
	const cityCode = useZStore(getCurrentCityCode) || GLOBAL_CITY_CODE;
	const paramKey = getProductListParamKey({
		entityType: entityType ?? '',
		entityId: entityId ?? '',
		sortType: sortType ?? '',
		filterType: filterType ?? '',
	});
	const productCardsData: TProduct[] = useZStore(state => {
		return (
			state.productList[paramKey]?.map(
				(id: string) => state.products[Number(id)],
			) ?? []
		);
	}, shallow);
	const { isFetching } = useAppSelector(
		state => getProductListDataByCityCode(state, cityCode, paramKey) ?? {},
	);

	const wrapperRef = useRef<HTMLDivElement | null>(null);
	const isOnScreen = useOnScreen({
		ref: wrapperRef,
		options: { threshold: 1 },
	});

	const memoizedProductCardsData = useMemo(() => {
		return productCardsData
			?.slice(0, 6)
			?.filter(
				productCardData => productCardData.listingPrice?.bestDiscount,
			)
			?.map(productCardData => ({
				...productCardData,
				listingPrice: {
					...productCardData.listingPrice,
					tourId:
						productCardData.listingPrice?.tourId ??
						Number(productCardData.id),
				},
				medias: productCardData.medias.filter(
					media => media.type === EMediaType.Image,
				) as unknown as TMedia<MediaType.IMAGE>[],
			}));
	}, [productCardsData]);

	if (!productCardsData?.length || productCardsData.length < 4) return null;

	return (
		<PageSection
			overrideStyles={{
				...(!isFetching && {
					root: pageSectionRootOverrideStyles,
				}),
				content: pageSectionContentOverrideStyles,
			}}
			trackingContext={{ onSectionViewed: onScrollIntoView }}
			title={sectionTitle}
			data-qa-marker='qaid-deal-or-no-deal-section'
			data-qa-marker-title-container='qaid-deal-or-no-deal-section-title-container'
			data-qa-marker-title='qaid-heading-2'
		>
			<RenderOneOf positionalConditions={[!isFetching, isFetching]}>
				<>
					<div className={styles.productCardsContainer}>
						{memoizedProductCardsData?.map(
							(productCardData, index) => (
								<MiniVerticalCard
									index={index}
									key={productCardData.id}
									parentIdentifier='Top Offers'
									cardType={PRODUCT_CARD_TYPE.TOP_OFFERS}
									enableProductCardViewEvent={false}
									{...productCardData}
								/>
							),
						)}
					</div>
					<div
						ref={wrapperRef}
						className={styles.marqueeContainer}
						data-qa-marker='qaid-deal-or-no-deal-section-marquee'
					>
						<Marquee
							id='topoffers'
							direction='left'
							play={isOnScreen}
							initialSlideIndex={0}
						>
							{offerLabels.map((label, index) => (
								<div
									key={`${label}-${index}`}
									className={styles.marqueeLabelContainer}
								>
									<Text
										as='span'
										color='semantic.text.white'
										textStyle={'ui.label.small.heavy'}
										className={styles.marqueeLabel}
									>
										{label}
									</Text>
									<StarIcon />
								</div>
							))}
						</Marquee>
					</div>
				</>
				<TopOffersSectionLoader />
			</RenderOneOf>
		</PageSection>
	);
};

export default TopOffers;
