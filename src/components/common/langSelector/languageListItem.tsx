import { useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';

import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import { LanguageListItemProps } from 'Components/common/langSelector/inteface';
import { LanguageSelectorListItem } from 'Components/common/langSelector/styles';
import Price from 'Components/common/price';
import SkeletonLoader from 'Components/common/skeletonLoader';

import { CalendarIcon } from 'Assets/svg/bookingPage';
import { RightArrowChevron } from 'Assets/svg/selectScreen';

import {
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getGuidedTourLanguageCode,
} from 'Utils/bookingFlowUtils';
import { getListingPrice } from 'Utils/pricingUtils';
import {
	getFirstAvailableTour,
	getSavingsPercent,
	getSavingsString,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { fetchPricingForRange } from 'Thunks/pricing';

import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const LanguageListItem = ({
	id,
	tourObj,
	currency,
	isOpenDated,
	handleNonAvailableTour,
	showBorder,
	isSelected,
	onTourSelect,
	showLoading,
}: LanguageListItemProps) => {
	const dispatch = useDispatch();

	const { lang, booking, product, pricing } = useSelector(state => {
		return {
			lang: getCurrentLanguageCode(state),
			booking: getBooking(state, id),
			product: getProduct(state, id),
			pricing: getPricing(state, id),
		};
	});

	const {
		tour,
		inventory,
		closestAvailable,
		isAvailable,
		scheduleInventory,
		tourId,
		variantId,
		hasOtherPrices,
	} = tourObj;

	const langCode = getGuidedTourLanguageCode(tour);
	const tourLang = strings.GUIDED_TOUR_LANGUAGES[langCode];

	const listingPrice = getListingPrice(inventory, currency, hasOtherPrices);
	const { originalPrice, finalPrice, currencyCode } = listingPrice || {};
	const savingsPercentage = getSavingsPercent({
		originalPrice,
		finalPrice,
	});
	const isSoldOut = !listingPrice;
	const savings = listingPrice ? savingsPercentage : 0;
	const savingsString = getSavingsString(savings, null, strings.SAVE_PERCENT);
	const scratchPriceAvailable = originalPrice > finalPrice;
	const showClosestAvailable =
		!isAvailable && !isOpenDated && closestAvailable?.closestAvailableDate;
	const { closestAvailableStrDate } = closestAvailable || {};
	const onTourChange = (isNextAvailable?: boolean) => {
		onTourSelect({
			isSelected,
			scheduleInventory,
			tourId,
			variantId,
			defaultSelection: false,
			tourObj: tour,
			isNextAvailable,
			userTriggered: true,
		});
	};

	useLayoutEffect(() => {
		if (showClosestAvailable && closestAvailable && !inventory) {
			dispatch(
				fetchPricingForRange({
					productId: id,
					variantId: variantId,
					lang,
					shouldSkipEarlyReturn: true,
					fromDate: closestAvailable?.closestAvailableStrDate,
					toDate: dayjs(closestAvailable?.closestAvailableStrDate)
						.add(1, 'day')
						.format('YYYY-MM-DD'),
				}),
			);
		}
	}, [showClosestAvailable, closestAvailable, inventory]);

	if (showLoading)
		return (
			<SkeletonLoader
				width='100%'
				height='6.2rem'
				borderRadius='0.6rem'
			/>
		);

	return (
		<LanguageSelectorListItem
			selected={isSelected}
			unavailable={isSoldOut || showClosestAvailable}
			onClick={isAvailable ? () => onTourChange() : () => {}}
			showBorder={showBorder}
			data-qa-marker='language-list-item'
		>
			<div className='left-group'>
				<div className='language-name' data-qa-marker='language-name'>
					{tourLang}
				</div>
				<Conditional if={!isSoldOut && showClosestAvailable}>
					<div
						aria-roledescription='language item button'
						className='closest-availability'
						data-qa-marker='language-closest-availability-cta'
						onClick={() => {
							handleNonAvailableTour(
								closestAvailableStrDate,
								langCode,
							);
							onTourChange(true);
						}}
					>
						<CalendarIcon
							width='14'
							height='14'
							color={COLORS.TEXT.PEACHY_ORANGE_3}
						/>
						<span>
							{`${
								closestAvailable?.isFutureDate
									? strings.NEXT_AVAILABLE
									: strings.PREV_AVAILABLE
							} ${closestAvailable?.closestAvailableDate}`}
						</span>
						<RightArrowChevron
							width='10'
							height='10'
							color={COLORS.TEXT.PEACHY_ORANGE_3}
						/>
					</div>
				</Conditional>
			</div>
			<div
				className='right-group'
				data-qa-marker='language-price-composition'
			>
				<Conditional if={listingPrice}>
					<Conditional if={hasOtherPrices || scratchPriceAvailable}>
						<div
							className='scratch-price'
							data-qa-marker='language-scratch-price'
						>
							{hasOtherPrices && strings.FROM + ' '}
							<Conditional if={scratchPriceAvailable}>
								<Price
									currencyCode={currencyCode}
									amount={originalPrice}
									className='scratch scratch-price'
								/>
							</Conditional>
						</div>
					</Conditional>
					<div className='price-composition'>
						<Conditional
							if={savingsPercentage >= 3 || savingsString}
						>
							<div
								className='save-booster-tag'
								data-qa-marker='language-save-booster-tag'
							>
								{savingsString}
							</div>
						</Conditional>
						<Price
							className='price'
							currencyCode={currencyCode}
							amount={finalPrice}
						/>
					</div>
				</Conditional>
				<Conditional if={isSoldOut}>
					<div
						className='sold-out'
						data-qa-marker='language-sold-out'
					>
						{strings.SOLD_OUT}
					</div>
				</Conditional>
			</div>
		</LanguageSelectorListItem>
	);
};
