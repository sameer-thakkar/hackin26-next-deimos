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

import Conditional from 'Components/common/conditional';
import { AllRecommendationsAddedScreen } from 'Components/common/crossSell/allRecommendationsAdded/AllRecommendationsAddedScreen';
import { AddOnCardWrapper } from 'Components/common/crossSell/productCard/addOn/AddOnCardWrapper';
import { ProductCardWrapper } from 'Components/common/crossSell/productCard/ProductCardWrapper';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';

import { getCurrency, getPriceSaved } from 'Utils/breakupUtils';
import type { MCrossSellRecommendations } from 'Utils/crossSell/types';
import { formatPrice } from 'Utils/gen';
import { getBooking, getBookingTgids, getBreakup } from 'Utils/stateUtils';

import { RecommendationCardViewTemplateContainer } from './styles';

interface IRecommendationCardViewTemplate {
	productCardsData: Array<MCrossSellRecommendations.IProduct>;
	selectedCardTourGroupId: number | null;
	baseTourGroupId: number | string;
	currentCity: string;
	isAddOnFlow: boolean;
	updateSelectedTourGroupId: (_tgid: number | null) => void;
	onCartNotFoundCTAClicked: () => void;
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
				isAddOnFlow,
				updateSelectedTourGroupId,
				toggleHeroBanner,
				onCartNotFoundCTAClicked,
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

			const {
				updateCartItems,
				resetCartUpdation,
				isBaseProductUnavailable,
			} = useUpsertCart();

			useEffect(() => {
				if (productCardsData?.length > 0 && baseBookingStore) {
					resetCartUpdation();
					updateCartItems({ action: 'add' });
				}
			}, []);

			const filteredProductCards = useMemo(() => {
				if (isAddOnFlow) {
					return productCardsData;
				}

				return productCardsData.filter(
					({ id }) => !bookingTgids.includes(String(id)),
				);
			}, [isAddOnFlow, productCardsData, bookingTgids]);

			useLayoutEffect(() => {
				toggleHeroBanner(filteredProductCards?.length !== 0);
			}, [filteredProductCards?.length, toggleHeroBanner]);

			useEffect(() => {
				if (!isPageViewedTracked.current) {
					if (
						filteredProductCards !== undefined &&
						bookingTgids !== undefined
					) {
						trackRecommendationsPageViewed(
							filteredProductCards?.length,
							isAddOnFlow,
						);
						isPageViewedTracked.current = true;
					}
				}
			}, [
				bookingTgids?.length,
				filteredProductCards,
				isAddOnFlow,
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
							shortSummary,
						} = cardData;
						const currentCardPosition = index + 1;
						const isLastCard =
							currentCardPosition ===
							filteredProductCards?.length;
						const isCardSelected =
							selectedCardTourGroupId === tourGroupId;

						const commonProps = {
							currentCardPosition,
							isLastCard,
							tourGroupId,
							name,
							listingPrice,
							imageUrl,
							ratingCount,
							reviewsDetails,
							baseTourGroupId,
							productRank: currentCardPosition,
							primaryCategory,
							subCategory: primarySubCategory,
							cityDisplayName: cityCode,
						};

						if (isAddOnFlow) {
							return (
								<AddOnCardWrapper
									key={`${tourGroupId}-add-on-product-card`}
									shortSummary={shortSummary}
									{...commonProps}
								/>
							);
						}

						return (
							<ProductCardWrapper
								key={`${tourGroupId}-cross-sell-product-card`}
								selectedCardTourGroupId={
									selectedCardTourGroupId
								}
								updateSelectedTourGroupId={
									updateSelectedTourGroupId
								}
								isCardSelected={isCardSelected}
								{...commonProps}
							/>
						);
					})}
					<Conditional if={isBaseProductUnavailable}>
						<LiveInventoryModal
							isMobile
							onClick={onCartNotFoundCTAClicked}
						/>
					</Conditional>
				</RecommendationCardViewTemplateContainer>
			);
		},
		(prevProps, nextProps) => {
			return isEqual(prevProps, nextProps);
		},
	);

RecommendationCardViewTemplate.displayName = 'RecommendationCardViewTemplate';

export { RecommendationCardViewTemplate };
