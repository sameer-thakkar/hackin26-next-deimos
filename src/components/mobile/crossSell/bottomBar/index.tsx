import { memo, useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Button } from '@headout/eevee';

import {
	CROSS_SELL_CTA_TYPES,
	CROSS_SELL_EVENT_PROPERTIES,
} from 'Containers/mobile/crossSell/providers/Analytics';
import { useCrossSellAnalytics } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useCrossSellAnalytics';

import Conditional from 'Components/common/conditional';
import ItemsSavingsStrip from 'Components/mobile/crossSell/bottomBar/itemsSavingsStrip';
import {
	BottomBarContainer,
	BottomBarWrapper,
	LeftContainer,
} from 'Components/mobile/crossSell/bottomBar/styles';

import { Chevron } from 'Assets/svg/recommendations';

import usePreviousProps from 'Hooks/usePreviousProps';
import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import {
	getPriceProfile,
	getTotalGuestCount,
	getTotalGuestTypeCount,
} from 'Utils/bookingUtils';
import {
	getBreakupObject,
	getCurrency,
	getPricePayable,
} from 'Utils/breakupUtils';
import { generateCrossSellCheckoutRoute } from 'Utils/crossSell/baseUtils';
import {
	computeDaysTillExperience,
	experienceDateTimeToUTC,
} from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import { getTourCityCode } from 'Utils/productUtils';
import {
	getBooking,
	getBookingTgids,
	getCitiesMap,
	getGroupSize,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
	getSelectionMap,
} from 'Utils/stateUtils';
import { getQueryObjectFromUrl, getSanitizedPaxQuery } from 'Utils/urlUtils';

import { BOOKING_FLOW_STAGE, PROFILE_TYPE } from 'Constants/constants';

type TBottomBarProps = {
	isSwipeSheetOpen: boolean;
	isAddOnFlow?: boolean;
	onOpenSwipeSheet: (position: string) => void;
	onCloseSwipeSheet: (position: string) => void;
};

const BottomBar = memo(
	({
		isSwipeSheetOpen,
		isAddOnFlow = false,
		onOpenSwipeSheet,
		onCloseSwipeSheet,
	}: TBottomBarProps) => {
		const router = useRouter();
		const {
			bookingTgids,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			selectionMap,
			groupSize,
			breakup,
			timeZone,
			baseExperienceFlowType,
			basePriceProfile,
			basePaxCount,
			basePaxTypeCount,
		} = useSelector(state => {
			const bookingTgids = getBookingTgids(state);
			const breakup = getBreakupObject(state);
			const { id: baseTgid } = getQueryObjectFromUrl(router.asPath);
			const baseProduct = getProduct(state, baseTgid);
			const baseBooking = getBooking(state, baseTgid);
			const basePricing = getPricing(state, baseTgid);
			const basePriceProfile = getPriceProfile(basePricing, baseBooking);
			const citiesMap = getCitiesMap(state) ?? {};
			const timeZone =
				citiesMap?.[getTourCityCode(baseProduct)]?.timeZone;
			const baseExperienceFlowType = getAnalyticsFlowType(baseProduct);
			const basePaxCount = getTotalGuestCount(baseBooking);
			const basePaxTypeCount = getTotalGuestTypeCount(baseBooking);

			return {
				bookingTgids,
				breakup,
				selectedDate: getSelectedDate(state, baseTgid),
				selectedTime: getSelectedTime(state, baseTgid),
				selectedTourId: getSelectedTourId(state, baseTgid),
				selectedVariantId: getSelectedVariantId(state, baseTgid),
				selectionMap: getSelectionMap(state, baseTgid),
				groupSize: getGroupSize(state, baseTgid),
				timeZone,
				baseExperienceFlowType,
				basePriceProfile,
				basePaxCount,
				basePaxTypeCount,
			};
		});

		const {
			trackAddOnCTAClicked,
			trackSkipToPaymentClicked,
			trackNextCTAClicked,
			trackCheckoutStarted,
			trackCrossSellCTAClicked,
		} = useCrossSellAnalytics();

		const showSkipCTA = bookingTgids.length <= 1;
		const toggleButtonCTA = isSwipeSheetOpen
			? strings.RECOMMENDATIONS_PAGE.HIDE_DETAILS
			: strings.RECOMMENDATIONS_PAGE.VIEW_DETAILS;
		const billableCurrency = getCurrency(breakup);
		const billablePrice = getPricePayable(breakup);
		let billablePriceAsString: string | null = null;
		if (billableCurrency) {
			billablePriceAsString = formatPrice(
				billablePrice,
				billableCurrency,
			);
		}

		const onToggleClick = () => {
			if (isAddOnFlow) {
				trackAddOnCTAClicked(CROSS_SELL_CTA_TYPES.ORDER_DETAILS);
			} else {
				trackCrossSellCTAClicked(CROSS_SELL_CTA_TYPES.ORDER_DETAILS);
			}

			if (isSwipeSheetOpen) {
				onCloseSwipeSheet(toggleButtonCTA);
			} else {
				onOpenSwipeSheet(toggleButtonCTA);
			}
		};

		const analyticsProperties = useMemo(() => {
			const { id: baseTgid } = getQueryObjectFromUrl(router.asPath);
			return {
				[CROSS_SELL_EVENT_PROPERTIES.TOUR_GROUP_ID]: String(baseTgid),
				[CROSS_SELL_EVENT_PROPERTIES.LEAD_TIME_DAYS]:
					computeDaysTillExperience(selectedDate, timeZone),
				[CROSS_SELL_EVENT_PROPERTIES.IS_GROUP]:
					basePriceProfile === PROFILE_TYPE.PER_GROUP,
				[CROSS_SELL_EVENT_PROPERTIES.FLOW_TYPE]: baseExperienceFlowType,
				[CROSS_SELL_EVENT_PROPERTIES.CART_VALUE]:
					billablePriceAsString ?? 0,
				[CROSS_SELL_EVENT_PROPERTIES.EXPERIENCE_DATE_TIME]:
					experienceDateTimeToUTC({
						dateStr: selectedDate,
						timeStr: selectedTime,
						originalTimezone: timeZone,
						targetTimezone: 'UTC',
					}),
				[CROSS_SELL_EVENT_PROPERTIES.TOUR_ID]: selectedTourId,
				[CROSS_SELL_EVENT_PROPERTIES.VARIANT_ID]: selectedVariantId,
				[CROSS_SELL_EVENT_PROPERTIES.PAX_COUNT]: basePaxCount,
				[CROSS_SELL_EVENT_PROPERTIES.PAX_TYPE]: basePaxTypeCount,
			};
		}, [
			baseExperienceFlowType,
			basePaxCount,
			basePaxTypeCount,
			basePriceProfile,
			billablePriceAsString,
			router.asPath,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			timeZone,
		]);

		const handleSkipClick = useCallback(() => {
			trackSkipToPaymentClicked(isAddOnFlow, analyticsProperties);

			const {
				lang,
				couponCode,
				id: baseTgid,
			} = getQueryObjectFromUrl(router.asPath);
			const commonRouteProps = {
				id: baseTgid,
				lang,
				stage: BOOKING_FLOW_STAGE.CHECKOUT,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
				couponCode,
			};

			const nextRoute = getBookingFlowRoute(commonRouteProps);
			const nextUrl = getBookingFlowUrl(commonRouteProps);
			router.replace(nextRoute, nextUrl);
		}, [
			analyticsProperties,
			groupSize,
			isAddOnFlow,
			router,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			selectionMap,
			trackSkipToPaymentClicked,
		]);

		const handleNextClick = useCallback(() => {
			const { id: baseTgid, currencyCode } = getQueryObjectFromUrl(
				router.asPath,
			);

			trackNextCTAClicked(isAddOnFlow, analyticsProperties);
			trackCheckoutStarted(analyticsProperties);

			const checkoutRoute = generateCrossSellCheckoutRoute({
				tourGroupId: baseTgid as string,
				currencyCode: currencyCode as string,
				isAddOnFlow,
			});

			router.push(checkoutRoute, checkoutRoute);
		}, [
			isAddOnFlow,
			analyticsProperties,
			router,
			trackCheckoutStarted,
			trackNextCTAClicked,
		]);

		const prevBookingTgidsLength = usePreviousProps(bookingTgids.length);

		return (
			<>
				<BottomBarContainer $isAddonFlow={isAddOnFlow}>
					<Conditional if={!isAddOnFlow}>
						<ItemsSavingsStrip
							shouldShowSavingsStrip={bookingTgids.length > 1}
							isSwipeSheetOpen={isSwipeSheetOpen}
						/>
					</Conditional>

					<BottomBarWrapper
						$primaryContent={strings.NEXT}
						$isAddonFlow={isAddOnFlow}
						$secondaryContent={strings.COMBO_UPSELL.CTA.SKIP}
						$showSkipCTA={false}
						$showTopBorder={bookingTgids.length > 1}
						$preventAnimation={
							bookingTgids.length > 1 &&
							prevBookingTgidsLength !== 1
						}
					>
						<LeftContainer
							$isSwipeSheetOpen={isSwipeSheetOpen}
							$showSkipCTA={false}
							$preventAnimation={true}
						>
							<div className='price'>{billablePriceAsString}</div>
							<button
								className='details-toggle-cta'
								onClick={onToggleClick}
							>
								{toggleButtonCTA}
								<Chevron />
							</button>
						</LeftContainer>

						<Button
							data-qa-marker={`cross-sell-cta`}
							as='button'
							size='medium'
							variant='primary'
							className='notranslate'
							primaryText={''}
							onClick={
								showSkipCTA ? handleSkipClick : handleNextClick
							}
						/>
					</BottomBarWrapper>
				</BottomBarContainer>
			</>
		);
	},
);

BottomBar.displayName = 'BottomBar';
export { BottomBar };
