import { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { useDispatch } from 'react-redux';

import { ProductPage } from '@headout/aqua';

import Calendar from 'Containers/common/calendar';
import {
	CROSS_SELL_CTA_TYPES,
	CROSS_SELL_EVENT_PROPERTIES,
	CROSS_SELL_SWIPESHEET_TYPES,
} from 'Containers/mobile/crossSell/providers/Analytics';
import { useCrossSellAnalytics } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useCrossSellAnalytics';
import { useUpsertCart } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useUpsertCart';
import GroupSelection from 'Containers/mobile/groupSelection';
import PersonSelection from 'Containers/mobile/personSelection';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import RenderOneOf from 'Components/common/renderOneOf';
import TimeListItem from 'Components/common/timeListItem';
import { ExperimentalVariantCard } from 'Components/mobile/experimentalSelectScreen/variantCard';
import { VariantsWrapper } from 'Components/mobile/experimentalSelectScreen/variants/styles';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { CloseIconWithoutBackground } from 'Assets/svg/checkout/CloseIcon';

import { VariantCardProvider } from 'Contexts/variantContext';
import type {
	IProductCardBase,
	TSwipeSheetPropsAndContent,
} from 'Utils/crossSell/types';
import { getCumulativeOriginalPrice } from 'Utils/pricingUtils';

import {
	resetBookingStore,
	setBookingUserFields,
	transferCartSelections,
} from 'Actions/booking';
import { initializeCartSelectionStoreItem } from 'Actions/cart';

import { PROFILE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	PaxSheetBottomBar,
	ProductSheetBottomBar,
} from '../sheetBottomBar/SheetBottomBar';

import { useAddToCartAnimation } from './hooks/useCardAnimations';
import { useProductSelectionManager } from './hooks/useProductSelectionManager';
import { useSelectionLoading } from './hooks/useSelectionLoading';
import { useStoreData } from './hooks/useStoreData';
import { useToggleState } from './hooks/useToggleState';
import { ProductCard } from './ProductCard';
import {
	BOOK_PAGE_BANNER_STYLES,
	BookPageBannerContainer,
	MoreDetailsProductDetailsWrapper,
	PaxSelectionSectionWrapper,
	PopupWrapper,
	TimeListItemWrapper,
	TimeSelectionWrapper,
} from './styles';

interface IProductCardWrapper extends IProductCardBase {
	baseTourGroupId: number | string;
	updateSelectedTourGroupId: (_tgid: number | null) => void;
}

const PAX_SWIPE_SHEET_HEADER_STYLES = {
	marginBottom: '0.5rem',
};
const DEFAULT_SWIPE_SHEET_HEADER_STYLES = {
	marginBottom: '1rem',
};

const ProductCardWrapper: React.FC<IProductCardWrapper> = memo(
	(props: IProductCardWrapper) => {
		const {
			baseTourGroupId,
			isCardSelected,
			tourGroupId,
			updateSelectedTourGroupId,
			selectedCardTourGroupId,
			productRank,
			...restProps
		} = props;

		const dispatch = useDispatch();
		const overflowContainerRef = useRef<HTMLDivElement>(null);

		const {
			trackCrossSellCTAClicked,
			trackExperienceCardClicked,
			trackExpandedCardViewed,
			trackSwipeSheetViewed,
			trackSwipeSheetClosed,
			trackMoreDatesClicked,
			trackAddToOrderClicked,
			trackExperiencePaxUpdated,
			trackCalendarOpened,
			trackCalendarClosed,
			trackScrollIntoView,
		} = useCrossSellAnalytics();

		const recommendationProductCommonAnalyticsProps = useMemo(
			() => ({
				[CROSS_SELL_EVENT_PROPERTIES.TGID]: tourGroupId,
				[CROSS_SELL_EVENT_PROPERTIES.TOUR_GROUP_ID]: tourGroupId, //additional so that existing events do not break
				[CROSS_SELL_EVENT_PROPERTIES.RANK_OF_TGID]: productRank,
				[CROSS_SELL_EVENT_PROPERTIES.PRICE]:
					restProps?.listingPrice?.finalPrice,
				[CROSS_SELL_EVENT_PROPERTIES.AVG_RATING]:
					restProps?.reviewsDetails?.averageRating,
				[CROSS_SELL_EVENT_PROPERTIES.CATEGORY]:
					restProps?.primaryCategory?.displayName,
				[CROSS_SELL_EVENT_PROPERTIES.CATEGORY_ID]:
					restProps?.primaryCategory?.id,
				[CROSS_SELL_EVENT_PROPERTIES.SUB_CATEGORY_ID]:
					restProps?.subCategory?.id,
				[CROSS_SELL_EVENT_PROPERTIES.SUB_CATEGORY_NAME]:
					restProps?.subCategory?.displayName,
				[CROSS_SELL_EVENT_PROPERTIES.EXPERIENCE_NAME]: restProps?.name,
				[CROSS_SELL_EVENT_PROPERTIES.CITY]: restProps?.cityDisplayName,
				[CROSS_SELL_EVENT_PROPERTIES.TOUR_ID]:
					restProps?.listingPrice?.tourId,
			}),
			[
				tourGroupId,
				productRank,
				restProps?.listingPrice?.finalPrice,
				restProps?.listingPrice?.tourId,
				restProps?.reviewsDetails?.averageRating,
				restProps?.primaryCategory?.displayName,
				restProps?.primaryCategory?.id,
				restProps?.subCategory?.id,
				restProps?.subCategory?.displayName,
				restProps?.name,
				restProps?.cityDisplayName,
			],
		);

		useEffect(() => {
			dispatch(
				initializeCartSelectionStoreItem({ id: String(tourGroupId) }),
			);
		}, [dispatch, tourGroupId]);

		const {
			baseExperienceBooking,
			baseExperiencePriceProfile,
			baseExperienceSelectedDate,
			checkoutMetadata,
			currencyCode,
			groupSize,
			isFlexibleStart,
			isPriceFetching,
			isProductFetching,
			language,
			pricingDetails,
			productCalendarInventoryData,
			productDetails,
			selectedDate,
			selectedInventoryType,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			selectionMap,
		} = useStoreData(tourGroupId, baseTourGroupId);

		const trackMoreDetailsClicked = () => {
			trackCrossSellCTAClicked(
				CROSS_SELL_CTA_TYPES.MORE_DETAILS,
				recommendationProductCommonAnalyticsProps,
			);
		};

		const trackDateSheetViewed = () => {
			trackMoreDatesClicked(recommendationProductCommonAnalyticsProps);
			trackCalendarOpened(recommendationProductCommonAnalyticsProps);
			trackSwipeSheetViewed(
				CROSS_SELL_SWIPESHEET_TYPES.DATE_SELECTION,
				recommendationProductCommonAnalyticsProps,
				sortedVariantList?.length,
			);
		};

		const trackVariantSheetViewed = () => {
			trackSwipeSheetViewed(
				CROSS_SELL_SWIPESHEET_TYPES.VARIANT_SELECTION,
				recommendationProductCommonAnalyticsProps,
				sortedVariantList?.length,
			);
		};

		const trackTimeSheetViewed = () => {
			trackSwipeSheetViewed(
				CROSS_SELL_SWIPESHEET_TYPES.TIME_SELECTION,
				recommendationProductCommonAnalyticsProps,
				sortedVariantList?.length,
			);
		};

		const trackPaxSheetViewed = () => {
			trackSwipeSheetViewed(
				CROSS_SELL_SWIPESHEET_TYPES.PAX_SELECTION,
				recommendationProductCommonAnalyticsProps,
				sortedVariantList?.length,
			);
		};

		const trackDateSheetClosed = () => {
			trackSwipeSheetClosed(
				CROSS_SELL_SWIPESHEET_TYPES.DATE_SELECTION,
				recommendationProductCommonAnalyticsProps,
				sortedVariantList?.length,
			);
			trackCalendarClosed(recommendationProductCommonAnalyticsProps);
		};

		const trackVariantSheetClosed = () => {
			trackSwipeSheetClosed(
				CROSS_SELL_SWIPESHEET_TYPES.VARIANT_SELECTION,
				recommendationProductCommonAnalyticsProps,
				sortedVariantList?.length,
			);
		};

		const trackTimeSheetClosed = () => {
			trackSwipeSheetClosed(
				CROSS_SELL_SWIPESHEET_TYPES.TIME_SELECTION,
				recommendationProductCommonAnalyticsProps,
				sortedVariantList?.length,
			);
		};

		const trackPaxSheetClosed = () => {
			trackSwipeSheetClosed(
				CROSS_SELL_SWIPESHEET_TYPES.PAX_SELECTION,
				recommendationProductCommonAnalyticsProps,
				sortedVariantList?.length,
			);
		};

		const trackOnPeopleChange = (count?: number, type?: string) => {
			trackExperiencePaxUpdated({
				...recommendationProductCommonAnalyticsProps,
				[CROSS_SELL_EVENT_PROPERTIES.PAX_TYPE]: type,
				[CROSS_SELL_EVENT_PROPERTIES.PAX_COUNT]: count,
			});
		};

		const trackCardScrolledIntoView = () => {
			trackScrollIntoView(tourGroupId);
		};

		/* toggle states */
		const [isCalendarOpen, openCalendar, closeCalendar] = useToggleState(
			false,
			`calendar-${tourGroupId}`,
			trackDateSheetViewed,
			trackDateSheetClosed,
		);
		const [
			isVariantSelectionDrawerOpen,
			openVariantSelectionDrawer,
			closeVariantSelectionDrawer,
		] = useToggleState(
			false,
			`variant-${tourGroupId}`,
			trackVariantSheetViewed,
			trackVariantSheetClosed,
		);
		const [
			isTimeSelectionDrawerOpen,
			openTimeSelectionDrawer,
			closeTimeSelectionDrawer,
		] = useToggleState(
			false,
			`time-${tourGroupId}`,
			trackTimeSheetViewed,
			trackTimeSheetClosed,
		);
		const [
			isPaxSelectionDrawerOpen,
			openPaxSelectionDrawer,
			closePaxSelectionDrawer,
		] = useToggleState(
			false,
			`pax-${tourGroupId}`,
			trackPaxSheetViewed,
			trackPaxSheetClosed,
		);
		const [
			isProductDetailsDrawerOpen,
			openProductDetailsDrawer,
			closeProductDetailsDrawer,
		] = useToggleState(
			false,
			`product-${tourGroupId}`,
			trackMoreDetailsClicked,
		);

		const {
			priceProfile,
			paxValidation,
			onDateChange,
			onTimeChange,
			onVariantSelected,
			sortedVariantList,
			sortedTimeSlots,
		} = useProductSelectionManager({
			analyticsProps: recommendationProductCommonAnalyticsProps,
			baseExperienceBooking,
			baseExperiencePriceProfile,
			baseExperienceSelectedDate,
			checkoutMetadata,
			closeTimeSelectionDrawer,
			closeVariantSelectionDrawer,
			isCardSelected,
			language,
			pricingDetails,
			productCalendarInventoryData,
			productDetails,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			tourGroupId,
		});

		const { updateCartItems, isCartUpdateLoading } = useUpsertCart();

		const {
			triggerAnimations,
			isCollapsed,
			isToastAnimationShown,
			showGreenStrip,
		} = useAddToCartAnimation();

		const cartSelectionDetails = useMemo(
			() => ({
				selectedDate,
				selectedTime,
				selectedTourId,
				selectedVariantId,
				selectionMap,
				groupSize,
				priceProfile,
				id: String(tourGroupId),
			}),
			[
				groupSize,
				priceProfile,
				selectedDate,
				selectedTime,
				selectedTourId,
				selectedVariantId,
				selectionMap,
				tourGroupId,
			],
		);

		const onExperienceAddAnimationComplete = useCallback(() => {
			dispatch(resetBookingStore({ id: tourGroupId }));
			dispatch(transferCartSelections(cartSelectionDetails, language));
			dispatch(
				setBookingUserFields({
					id: String(tourGroupId),
					tourId: selectedTourId,
					time: String(selectedTime),
					pricing: pricingDetails,
				}),
			);
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, [
			cartSelectionDetails,
			dispatch,
			pricingDetails,
			selectedTime,
			selectedTourId,
			tourGroupId,
		]);

		const addItemToCartSelections = useCallback(() => {
			updateCartItems({
				cartSelectionDetails,
				action: 'add',
				onSuccess: () => {
					triggerAnimations(onExperienceAddAnimationComplete);
				},
			});

			trackAddToOrderClicked(recommendationProductCommonAnalyticsProps);
		}, [
			cartSelectionDetails,
			onExperienceAddAnimationComplete,
			recommendationProductCommonAnalyticsProps,
			trackAddToOrderClicked,
			triggerAnimations,
			updateCartItems,
		]);

		const onProductCardSelected = useCallback(() => {
			if (selectedCardTourGroupId === tourGroupId) return;
			updateSelectedTourGroupId(tourGroupId);
			trackExperienceCardClicked(
				recommendationProductCommonAnalyticsProps,
			);
		}, [
			selectedCardTourGroupId,
			tourGroupId,
			updateSelectedTourGroupId,
			trackExperienceCardClicked,
			recommendationProductCommonAnalyticsProps,
		]);

		const touchEventsClickHandler = (e: React.TouchEvent) => {
			if (overflowContainerRef.current) {
				const hasScrolled = overflowContainerRef.current.scrollTop > 0;
				if (hasScrolled) {
					e.stopPropagation();
				}
			}
		};

		const { isSelectionLoading } = useSelectionLoading(
			isProductFetching,
			isPriceFetching,
			productDetails,
			pricingDetails,
		);

		const timeSlotCards = useMemo(
			() =>
				sortedTimeSlots?.map((slot: any, index: number) => {
					const {
						id,
						key,
						timeSlot,
						priceTag,
						hasSingleVariant,
						duration,
						inventoryType,
						inventory,
						tour,
						openCloseTime,
					} = slot;

					return (
						<TimeListItem
							tgid={id as string}
							key={`${key}-${index}`}
							timeSlot={timeSlot}
							isActive={selectedTime === timeSlot}
							priceTag={priceTag}
							singleTimeSlotMode={sortedTimeSlots?.length === 1}
							hasSingleVariant={hasSingleVariant}
							duration={duration}
							inventoryType={inventoryType}
							openCloseTime={openCloseTime}
							inventory={inventory}
							tour={tour}
							onDropDownItemSelect={() => {
								onTimeChange(timeSlot);
							}}
							isCrossSell
						/>
					);
				}),
			[onTimeChange, selectedTime, sortedTimeSlots],
		);

		const variantSelectionCards = useMemo(() => {
			return sortedVariantList?.map((tour: any, index: number) => (
				<ExperimentalVariantCard
					key={`${tour.tourId}${tour.variantId}${index}`}
					tour={tour}
					cardIndex={index}
					isCrossSell
					hideDiscountEntities
					onCardClicked={onVariantSelected}
					disableAutoScroll
				/>
			));
		}, [onVariantSelected, sortedVariantList]);

		const paxSelectionInfo = checkoutMetadata?.paxSelectionInstructions;
		const isPerPersonPriceProfile =
			priceProfile?.priceProfileType === PROFILE_TYPE.PER_PERSON;

		const cumulativeRetailPrice = useMemo(() => {
			if (priceProfile && isCardSelected) {
				return getCumulativeOriginalPrice(
					priceProfile,
					selectionMap,
					groupSize,
				);
			}

			return null;
		}, [groupSize, isCardSelected, priceProfile, selectionMap]);

		const swipeSheetPropsAndContent: TSwipeSheetPropsAndContent =
			/* to be able to maintain a single-instance of swipe-sheet */
			useMemo(() => {
				if (isVariantSelectionDrawerOpen) {
					return {
						key: 'variant-popup',
						headerStyles: DEFAULT_SWIPE_SHEET_HEADER_STYLES,
						heading: strings.RECOMMENDATIONS_PAGE.SELECT_PREFERENCE,
						onClose: closeVariantSelectionDrawer,
						content: (
							<VariantCardProvider
								tourGroupId={tourGroupId}
								isCrossSell
							>
								<VariantsWrapper $hasBottomSheet={false}>
									{variantSelectionCards}
								</VariantsWrapper>
							</VariantCardProvider>
						),
					};
				}

				if (isTimeSelectionDrawerOpen) {
					return {
						key: 'time-popup',
						headerStyles: DEFAULT_SWIPE_SHEET_HEADER_STYLES,
						heading: strings.SELECT_TIME,
						onClose: closeTimeSelectionDrawer,
						content: (
							<TimeSelectionWrapper>
								<TimeListItemWrapper>
									{timeSlotCards}
								</TimeListItemWrapper>
							</TimeSelectionWrapper>
						),
					};
				}

				if (isPaxSelectionDrawerOpen) {
					return {
						key: 'pax-popup',
						headerStyles: PAX_SWIPE_SHEET_HEADER_STYLES,
						heading: strings.RECOMMENDATIONS_PAGE.ADD_GUESTS,
						onClose: closePaxSelectionDrawer,
						content: (
							<PaxSelectionSectionWrapper>
								{paxSelectionInfo && (
									<BookPageBannerContainer>
										<BookPageBanner
											markdown={paxSelectionInfo}
											showHeading={false}
											isExperimentalSelectPage={false}
											containerStyles={
												BOOK_PAGE_BANNER_STYLES
											}
										/>
									</BookPageBannerContainer>
								)}
								<RenderOneOf
									positionalConditions={[
										isPerPersonPriceProfile,
										!isPerPersonPriceProfile,
									]}
								>
									<PersonSelection
										//@ts-ignore
										id={String(tourGroupId)}
										isCrossSell
										hideDiscountEntities
										trackOnPeopleChange={
											trackOnPeopleChange
										}
									/>
									<GroupSelection
										//@ts-ignore
										id={String(tourGroupId)}
										isCrossSell
										hideDiscountEntities
										trackOnPeopleChange={
											trackOnPeopleChange
										}
									/>
								</RenderOneOf>
							</PaxSelectionSectionWrapper>
						),
					};
				}

				if (isProductDetailsDrawerOpen) {
					return {
						key: 'product-popup',
						headerStyles: DEFAULT_SWIPE_SHEET_HEADER_STYLES,
						heading: strings.COMBO_UPSELL.MORE_DETAILS,
						onClose: closeProductDetailsDrawer,
						content: (
							<MoreDetailsProductDetailsWrapper>
								<ProductPage
									tourGroupId={tourGroupId}
									currency={currencyCode}
									showCustomDiscount={true}
								/>
							</MoreDetailsProductDetailsWrapper>
						),
					};
				}

				return null;
				// eslint-disable-next-line react-hooks/exhaustive-deps
			}, [
				closePaxSelectionDrawer,
				closeProductDetailsDrawer,
				closeTimeSelectionDrawer,
				closeVariantSelectionDrawer,
				isPaxSelectionDrawerOpen,
				isPerPersonPriceProfile,
				isProductDetailsDrawerOpen,
				isTimeSelectionDrawerOpen,
				isVariantSelectionDrawerOpen,
				paxSelectionInfo,
				timeSlotCards,
				tourGroupId,
				variantSelectionCards,
				currencyCode,
			]);

		const shouldShowCardExpandedState = Boolean(
			isCardSelected &&
				!isSelectionLoading &&
				productDetails &&
				pricingDetails,
		);

		useEffect(() => {
			if (shouldShowCardExpandedState) {
				trackExpandedCardViewed(
					recommendationProductCommonAnalyticsProps,
				);
			}
		}, [
			recommendationProductCommonAnalyticsProps,
			shouldShowCardExpandedState,
			trackExpandedCardViewed,
		]);

		const commonProductCardProps = {
			selectedDate,
			selectedTime,
			selectedTourId,
			isCardSelected,
			isSelectionLoading,
			shouldShowCardExpandedState,
			trackScrollIntoView: trackCardScrolledIntoView,
			onProductCardSelected,
			priceProfile,
			pricingDetails,
			paxValidation,
			productRank,
			tourGroupId,
			selectionMap,
			addItemToCartSelections,
		};

		return (
			<>
				<ProductCard
					cumulativeFinalPrice={cumulativeRetailPrice}
					groupSize={groupSize}
					isCartUpdateLoading={isCartUpdateLoading}
					isCollapsed={isCollapsed}
					isFlexibleStart={isFlexibleStart}
					isPriceFetching={isPriceFetching}
					isToastAnimationShown={isToastAnimationShown}
					onDateChange={onDateChange}
					openCalendar={openCalendar}
					openPaxSelectionDrawer={openPaxSelectionDrawer}
					openProductDetailsDrawer={openProductDetailsDrawer}
					openTimeSelectionDrawer={openTimeSelectionDrawer}
					openVariantSelectionDrawer={openVariantSelectionDrawer}
					selectedInventoryType={selectedInventoryType}
					selectedVariantId={selectedVariantId}
					showGreenStrip={showGreenStrip}
					sortedVariantList={sortedVariantList}
					timeSlots={sortedTimeSlots}
					variants={productDetails?.variants}
					{...commonProductCardProps}
					{...restProps}
				/>
				<Conditional if={isCalendarOpen}>
					<Calendar
						changeQueryOnSelection={false}
						id={tourGroupId}
						isCrossSell
						onClose={closeCalendar}
						selectedDate={selectedDate}
						shouldNotFireCalendarOpenEvents
						trackDateSelected={({ date }: { date: string }) => {
							onDateChange(date);
						}}
					/>
				</Conditional>
				<PopupWrapper>
					<PopUpSlide
						visible={Boolean(swipeSheetPropsAndContent)}
						onClose={swipeSheetPropsAndContent?.onClose}
						zIndex={1001}
						isSelectorModal
						fullHeight
						allowTouchEvents
					>
						<div className='header'>
							<LP className='heading'>
								{swipeSheetPropsAndContent?.heading}
							</LP>
							<button
								className='close-btn'
								onClick={swipeSheetPropsAndContent?.onClose}
							>
								<CloseIconWithoutBackground />
							</button>
						</div>
						<div
							className='overflow-container'
							ref={overflowContainerRef}
							onTouchStart={touchEventsClickHandler}
							onTouchMove={touchEventsClickHandler}
							onTouchEnd={touchEventsClickHandler}
						>
							{swipeSheetPropsAndContent?.content}
						</div>
					</PopUpSlide>
				</PopupWrapper>
				<ProductSheetBottomBar
					onSelectClick={() => {
						onProductCardSelected();
						closeProductDetailsDrawer();
					}}
					listingPrice={restProps?.listingPrice}
					isEntering={isProductDetailsDrawerOpen}
				/>
				<PaxSheetBottomBar
					onAddClick={() => {
						addItemToCartSelections();
						closePaxSelectionDrawer();
					}}
					isEntering={isPaxSelectionDrawerOpen}
					listingPrice={restProps?.listingPrice}
					totalPayable={cumulativeRetailPrice}
				/>
			</>
		);
	},
);

ProductCardWrapper.displayName = 'ProductCardWrapper';

export { ProductCardWrapper };
