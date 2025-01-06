import { useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';

import { Dropdown } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import type { FilterListItemProps } from 'Components/common/filterSelector/inteface';
import { FilterSelectorListItem } from 'Components/common/filterSelector/styles';
import Price from 'Components/common/price';
import SkeletonLoader from 'Components/common/skeletonLoader';

import { CalendarIcon } from 'Assets/svg/bookingPage';
import { RightArrowChevron } from 'Assets/svg/selectScreen';

import { getListingPrice } from 'Utils/pricingUtils';
import {
	getPropertyValueLocalisation,
	getSavingsPercent,
	getSavingsString,
} from 'Utils/productUtils';
import { getCurrentLanguageCode, getProduct } from 'Utils/stateUtils';

import { fetchPricingForRange } from 'Thunks/pricing';

import { strings } from 'Constants/strings';

export const FilterListItem = ({
	id,
	tourObj,
	currency,
	isOpenDated,
	handleNonAvailableTour,
	showBorder,
	isSelected,
	onTourSelect,
	showLoading,
	filterValue,
	isDesktop,
}: FilterListItemProps) => {
	const dispatch = useDispatch();

	const { lang, product } = useSelector(state => ({
		lang: getCurrentLanguageCode(state),
		product: getProduct(state, id),
	}));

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

	const langCode = filterValue;
	const tourLang = getPropertyValueLocalisation({
		product,
		propertyValueLabel: langCode,
	});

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
	const scrollToVariantSection = () => {
		const element = document.getElementById('variant_selection_section');
		if (!element) return;
		const offset = isDesktop ? 127 : 76;
		const elementPosition =
			element.getBoundingClientRect().top + window.pageYOffset;
		const scrollToPosition = elementPosition - offset;
		window.scrollTo({
			top: scrollToPosition,
			behavior: 'smooth',
		});
	};
	const onTourChange = (isNextAvailable?: boolean) => {
		setTimeout(scrollToVariantSection, isDesktop ? 100 : 450);
		onTourSelect({
			isSelected,
			scheduleInventory,
			tourId,
			variantId,
			defaultSelection: false,
			tourObj: tour,
			isNextAvailable,
			userTriggered: true,
			filter: filterValue,
		});
	};

	const clickHandler = () => {
		if (isAvailable) onTourChange();
		else if (!isSoldOut && showClosestAvailable) {
			handleNonAvailableTour(closestAvailableStrDate, langCode);
			setTimeout(() => onTourChange(true), 1);
		}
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

	const content = (
		<FilterSelectorListItem
			selected={isSelected}
			unavailable={isSoldOut || showClosestAvailable}
			onClick={clickHandler}
			showBorder={showBorder}
			data-qa-marker='language-list-item'
		>
			<div className='left-group'>
				<div className='filter-name' data-qa-marker='filter-name'>
					{tourLang}
				</div>
				<Conditional if={!isSoldOut && showClosestAvailable}>
					<div
						aria-roledescription='language item button'
						className='closest-availability'
						data-qa-marker='language-closest-availability-cta'
						onClick={clickHandler}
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
							className='right-arrow-chevron'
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
		</FilterSelectorListItem>
	);

	return isDesktop ? (
		<Dropdown.Item asChild>{content}</Dropdown.Item>
	) : (
		content
	);
};
