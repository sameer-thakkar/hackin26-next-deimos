import React, {
	memo,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
} from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import isEqual from 'lodash.isequal';

import { useCrossSellAnalytics } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useCrossSellAnalytics';
import { useUpsertCart } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useUpsertCart';

import { ErrorBoundary } from 'Components/common/errorBoundary';

import { getCurrency, getPriceSaved } from 'Utils/breakupUtils';
import { MCrossSellRecommendations } from 'Utils/crossSell/types';
import { formatPrice } from 'Utils/gen';
import { getBooking, getBookingTgids, getBreakup } from 'Utils/stateUtils';

import { AllRecommendationsAddedScreen } from '../allRecommendationsAdded/AllRecommendationsAddedScreen';
import { ProductCardWrapper } from '../productCard/ProductCardWrapper';

import { RecommendationCardViewTemplateContainer } from './styles';

interface IRecommendationCardViewTemplate {
	productCardsData: Array<MCrossSellRecommendations.IProduct>;
	selectedCardTourGroupId: number | null;
	baseTourGroupId: number | string;
	currentCity: string;
	updateSelectedTourGroupId: (_tgid: number | null) => void;
	toggleHeroBanner: (isVisible: boolean) => void;
}

const RecommendationCardViewTemplate: React.FC<IRecommendationCardViewTemplate> =
	memo(
		(props: IRecommendationCardViewTemplate) => {
			const {
				productCardsData,
				selectedCardTourGroupId,
				baseTourGroupId,
				currentCity,
				updateSelectedTourGroupId,
				toggleHeroBanner,
			} = props;

			const isPageViewedTracked = useRef<boolean>(false);
			const { trackRecommendationsPageViewed } = useCrossSellAnalytics();

			const getStateSelectorItems = useCallback(
				(state: any) => {
					const breakup = getBreakup(state);
					const savedAmt = formatPrice(
						getPriceSaved(breakup),
						getCurrency(breakup),
					);

					return {
						bookingTgids: getBookingTgids(state),
						savedAmt: savedAmt,
						baseBookingStore:
							getBooking(state, baseTourGroupId) ?? null,
					};
				},
				[baseTourGroupId],
			);

			const { bookingTgids, savedAmt, baseBookingStore } = useSelector(
				getStateSelectorItems,
				shallowEqual,
			);

			const { updateCartItems, resetCartUpdation } = useUpsertCart();

			useEffect(() => {
				if (productCardsData?.length > 0 && baseBookingStore) {
					resetCartUpdation();
					updateCartItems({ action: 'add' });
				}
			}, []);

			const filteredProductCards = useMemo(() => {
				return productCardsData.filter(
					({ id }) => !bookingTgids.includes(String(id)),
				);
			}, [productCardsData, bookingTgids]);

			useLayoutEffect(() => {
				toggleHeroBanner(filteredProductCards?.length !== 0);
			}, [filteredProductCards?.length, toggleHeroBanner]);

			//this should ideally be on the recommendations page
			useEffect(() => {
				if (!isPageViewedTracked.current) {
					if (
						filteredProductCards !== undefined &&
						bookingTgids !== undefined
					) {
						trackRecommendationsPageViewed(
							filteredProductCards?.length,
							bookingTgids?.length,
						);
						isPageViewedTracked.current = true;
					}
				}
			}, [
				bookingTgids?.length,
				filteredProductCards,
				trackRecommendationsPageViewed,
			]);

			if (filteredProductCards && filteredProductCards.length === 0) {
				return (
					<AllRecommendationsAddedScreen
						savingsAmount={savedAmt}
						baseExperienceCity={currentCity}
					/>
				);
			}

			return (
				<ErrorBoundary label='Recommendation View Template'>
					<RecommendationCardViewTemplateContainer>
						{filteredProductCards?.map((cardData, index) => {
							const {
								id: tourGroupId,
								name,
								listingPrice,
								ratingCount,
								reviewsDetails,
								imageUrl,
								primaryCategory,
								primarySubCategory,
								cityCode,
							} = cardData;
							const currentCardPosition = index + 1;
							const isLastCard =
								currentCardPosition ===
								filteredProductCards?.length;
							const isCardExpanded =
								selectedCardTourGroupId === tourGroupId;

							return (
								<ProductCardWrapper
									key={`${tourGroupId}-recommended`}
									currentCardPosition={currentCardPosition}
									isLastCard={isLastCard}
									selectedCardTourGroupId={
										selectedCardTourGroupId
									}
									tourGroupId={tourGroupId}
									name={name}
									listingPrice={listingPrice}
									ratingCount={ratingCount}
									reviewsDetails={reviewsDetails}
									imageUrl={imageUrl}
									baseTourGroupId={baseTourGroupId}
									updateSelectedTourGroupId={
										updateSelectedTourGroupId
									}
									isCardExpanded={isCardExpanded}
									productRank={currentCardPosition}
									primaryCategory={primaryCategory}
									subCategory={primarySubCategory}
									cityDisplayName={cityCode}
								/>
							);
						})}
					</RecommendationCardViewTemplateContainer>
				</ErrorBoundary>
			);
		},
		(prevProps, nextProps) => {
			return isEqual(prevProps, nextProps);
		},
	);

RecommendationCardViewTemplate.displayName = 'RecommendationCardViewTemplate';

export { RecommendationCardViewTemplate };
