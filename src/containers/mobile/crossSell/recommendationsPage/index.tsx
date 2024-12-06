import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import {
	checkValidRecommendations,
	useBulkCalendar,
} from 'Containers/mobile/crossSell/recommendationsPage/hooks/useBulkCalendar';
import { useCartRecommendations } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useCartRecommendations';
import { useConsistentLoadingState } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useConsistentLoadingState';
import { useCrossSellAnalytics } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useCrossSellAnalytics';
import { useSynchronizedCartFetch } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useSynchronizedCartFetch';

import Conditional from 'Components/common/conditional';
import { HeroBanner } from 'Components/common/crossSell/heroBanner/HeroBanner';
import { RecommendationsPageHeader } from 'Components/common/crossSell/pageHeader/CrossSellHeader';
import { RecommendationsLoader } from 'Components/common/crossSell/PageSkeleton';
import { RecommendationCardViewTemplate } from 'Components/common/crossSell/recommendationViewTemplate';
import { LiveInventoryModal } from 'Components/common/liveInventoryModal';
import { BottomBar } from 'Components/mobile/crossSell/bottomBar';
import { CartOrderDetailsSwipeSheet } from 'Components/mobile/crossSell/orderDetails';

import { useBackButtonSwipeSheet } from 'Hooks/useBackAddressableSheet';
import {
	checkIsEmptyObject,
	filterOutAvailableProductsUsingBaseExperience,
	getRelevantCalendarInventories,
} from 'Utils/crossSell/baseUtils';
import { getTGIDsFromRawRecommendations } from 'Utils/crossSell/recommendations';
import { addDurationToDate, subtractDurationFromDate } from 'Utils/dateUtils';
import {
	getBookingTgids,
	getCalendarInventoriesStoreData,
	getCurrentCityTimeZone,
	getRelevantCartRecommendations,
	getSandboxID,
	getSelectedDate,
} from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { CROSS_SELL_SWIPESHEET_TYPES } from '../providers/Analytics';

import { deleteCart } from './hooks/useUpsertCart';
import { PageWrapper } from './styles';

const RecommendationsPage = memo(
	() => {
		const router = useRouter();
		const {
			id: baseTourGroupId,
			date: baseExperienceFallbackDate,
			isAddOnFlow,
		} = getQueryObjectFromUrl(router.asPath) as Record<string, string>;

		const [selectedTourGroupId, setSelectedTourGroupId] = useState<
			number | null
		>(null);

		const {
			isOpen: isOrderDetailsSheetOpen,
			setIsOpen: setIsOrderDetailsSheetOpen,
		} = useBackButtonSwipeSheet(false, 'order-details');

		const [isHeroBannerVisible, setIsHeroBannerVisible] =
			useState<boolean>(true);

		const { trackSwipeSheetViewed, trackSwipeSheetClosed } =
			useCrossSellAnalytics();

		const toggleHeroBanner = useCallback((isVisible: boolean = true) => {
			setIsHeroBannerVisible(isVisible);
		}, []);

		const onOpenOrderDetailsSwipeSheet = useCallback(
			(_position: string) => {
				setIsOrderDetailsSheetOpen(true);
				trackSwipeSheetViewed(
					CROSS_SELL_SWIPESHEET_TYPES.ORDER_DETAILS,
				);
			},
			[trackSwipeSheetViewed],
		);

		const onCloseOrderDetailsSwipeSheet = useCallback(
			(_position: string) => {
				setIsOrderDetailsSheetOpen(false);
				trackSwipeSheetClosed(
					CROSS_SELL_SWIPESHEET_TYPES.ORDER_DETAILS,
				);
			},
			[trackSwipeSheetClosed],
		);

		const updateSelectedTourGroupId = useCallback(
			(_tourGroupId: number | null) => {
				if (_tourGroupId === undefined) return;
				setSelectedTourGroupId(_tourGroupId);
			},
			[],
		);

		const getStateSelectorItems = useCallback(
			(state: any) => {
				const baseSelectedExperienceDate =
					getSelectedDate(state, baseTourGroupId) ??
					baseExperienceFallbackDate;
				const experienceTimeZone = getCurrentCityTimeZone(state);
				const currentDate = getCurrentCityTimeZone(experienceTimeZone);
				const bookingTgidsLength = getBookingTgids(state).length;

				return {
					baseSelectedExperienceDate,
					currentDate,
					cartRecommendationsData: getRelevantCartRecommendations(
						state,
						baseTourGroupId,
					),
					bookingTgidsLength,
					calendarInventoriesStoreData:
						getCalendarInventoriesStoreData(state),
					hsid: getSandboxID(state),
				};
			},
			[baseExperienceFallbackDate, baseTourGroupId],
		);

		const {
			cartRecommendationsData,
			calendarInventoriesStoreData,
			baseSelectedExperienceDate,
			currentDate,
			bookingTgidsLength,
			hsid,
		} = useSelector(getStateSelectorItems, shallowEqual);

		const {
			isCartRecommendationsFetching,
			isCartRecommendationsError,
			refetchCartRecommendationsData,
		} = useCartRecommendations(baseTourGroupId, Boolean(isAddOnFlow));

		const recommendationsTGIDMap = useMemo(() => {
			return getTGIDsFromRawRecommendations(
				cartRecommendationsData?.recommendations?.tourGroups[0]?.items,
			);
		}, [cartRecommendationsData?.recommendations?.tourGroups]);

		const {
			isCalendarInventoryFetching,
			isCalendarInventoryError,
			refetchBulkCalendar,
		} = useBulkCalendar({
			tgids: recommendationsTGIDMap,
			tourGroupId: baseTourGroupId,
			fromDate: subtractDurationFromDate(currentDate, 7, 'day'),
			toDate: addDurationToDate(baseSelectedExperienceDate, 1, 'month'),
			enabled: false,
		});

		const { isCartLoading, isBaseProductUnavailable, isCartNotFound } =
			useSynchronizedCartFetch({
				tourGroupId: parseInt(baseTourGroupId),
				populateBreakup: true,
				disableUserFieldsFetching: true,
			});

		const relevantCalendarInventories = useMemo(() => {
			return getRelevantCalendarInventories(
				recommendationsTGIDMap,
				calendarInventoriesStoreData,
			);
		}, [calendarInventoriesStoreData, recommendationsTGIDMap]);

		useEffect(() => {
			if (!cartRecommendationsData) {
				refetchCartRecommendationsData();
			}
		}, [cartRecommendationsData, refetchCartRecommendationsData]);

		useEffect(() => {
			if (cartRecommendationsData) {
				const { recommendations } = cartRecommendationsData;
				const hasValidRecommendations =
					checkValidRecommendations(recommendations);

				if (
					hasValidRecommendations &&
					(!relevantCalendarInventories ||
						checkIsEmptyObject(relevantCalendarInventories))
				) {
					refetchBulkCalendar();
				}
			}
		}, [
			cartRecommendationsData,
			refetchBulkCalendar,
			relevantCalendarInventories,
		]);

		const availableCartRecommendationProducts = useMemo(() => {
			return filterOutAvailableProductsUsingBaseExperience(
				cartRecommendationsData,
				baseSelectedExperienceDate,
				relevantCalendarInventories,
			);
		}, [
			cartRecommendationsData,
			baseSelectedExperienceDate,
			relevantCalendarInventories,
		]);

		const isOverallLoading = useConsistentLoadingState([
			isCartRecommendationsFetching,
			isCalendarInventoryFetching,
			isCartLoading,
		]);

		const onCartNotFoundCTAClicked = useCallback(() => {
			deleteCart(baseTourGroupId, hsid);
			window.open(`/book/${baseTourGroupId}/select/`, '_self');
		}, [baseTourGroupId]);

		if (isOverallLoading || isCartLoading) {
			return <RecommendationsLoader isAddOnFlow={Boolean(isAddOnFlow)} />;
		}

		const hideRecommendationProducts =
			!cartRecommendationsData ||
			!availableCartRecommendationProducts ||
			availableCartRecommendationProducts?.length === 0 ||
			isCartRecommendationsError ||
			isCalendarInventoryError ||
			!baseSelectedExperienceDate;

		return (
			<>
				<RecommendationsPageHeader
					showAddOnHeader={Boolean(isAddOnFlow)}
				/>
				<PageWrapper>
					<Conditional if={isHeroBannerVisible || isAddOnFlow}>
						<HeroBanner
							showAddOnBanner={Boolean(isAddOnFlow)}
							cityName={
								cartRecommendationsData?.cities?.[0]
									?.displayName ?? ''
							}
						/>
					</Conditional>
					<Conditional if={!hideRecommendationProducts}>
						<RecommendationCardViewTemplate
							onCartNotFoundCTAClicked={onCartNotFoundCTAClicked}
							isAddOnFlow={Boolean(isAddOnFlow)}
							baseTourGroupId={baseTourGroupId}
							currentCity={
								cartRecommendationsData?.cities[0]
									?.displayName ?? ''
							}
							productCardsData={
								availableCartRecommendationProducts
							}
							selectedCardTourGroupId={selectedTourGroupId}
							toggleHeroBanner={toggleHeroBanner}
							updateSelectedTourGroupId={
								updateSelectedTourGroupId
							}
						/>
					</Conditional>
					<Conditional if={bookingTgidsLength > 0}>
						<CartOrderDetailsSwipeSheet
							isAddOnFlow={Boolean(isAddOnFlow)}
							baseTgid={baseTourGroupId}
							isOpen={isOrderDetailsSheetOpen}
							closeSwipeSheet={onCloseOrderDetailsSwipeSheet}
						/>
						<BottomBar
							isAddOnFlow={Boolean(isAddOnFlow)}
							isSwipeSheetOpen={isOrderDetailsSheetOpen}
							onOpenSwipeSheet={onOpenOrderDetailsSwipeSheet}
							onCloseSwipeSheet={onCloseOrderDetailsSwipeSheet}
						/>
					</Conditional>
					<Conditional
						if={isBaseProductUnavailable || isCartNotFound}
					>
						<LiveInventoryModal
							isMobile
							onClick={onCartNotFoundCTAClicked}
						/>
					</Conditional>
				</PageWrapper>
			</>
		);
	},
	(_prevProps, _nextProps) => true,
);

RecommendationsPage.displayName = 'RecommendationsPage';

export { RecommendationsPage };
