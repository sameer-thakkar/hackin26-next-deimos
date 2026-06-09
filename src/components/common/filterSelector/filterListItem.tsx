import { useLayoutEffect } from 'react';
import dayjs from 'dayjs';

import { Dropdown, Link } from '@headout/eevee';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import type { FilterListItemProps } from 'Components/common/filterSelector/inteface';
import { FilterSelectorListItem } from 'Components/common/filterSelector/styles';
import Price from 'Components/common/price';
import SkeletonLoader from 'Components/common/skeletonLoader';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { isHeadoutHost } from 'Utils/hostUtils';
import { getListingPrice } from 'Utils/pricingUtils';
import {
	getPropertyValueLocalisation,
	getSavingsPercent,
	getSavingsString,
} from 'Utils/productUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getHost,
	getProduct,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchPricingForRange } from 'Thunks/pricing';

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
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();

	const {
		lang,
		product,
		host,
		booking: { isSelectPageExperimentalFlow },
	} = useAppSelector(state => ({
		lang: getCurrentLanguageCode(state),
		product: getProduct(state, id),
		host: getHost(state),
		booking: getBooking(state, id),
	}));

	const { mweb: isNewSelectPageMweb, desktop: isNewSelectPageDesktop } =
		isSelectPageExperimentalFlow || {};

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
	const savingsString = getSavingsString(
		savings,
		null,
		intl.t('OFF_PERCENT'),
		intl,
	);
	const scratchPriceAvailable = originalPrice > finalPrice;
	const showClosestAvailable =
		!isAvailable && !isOpenDated && closestAvailable?.closestAvailableDate;
	const { closestAvailableStrDate } = closestAvailable || {};
	const scrollToVariantSection = () => {
		const element = document.getElementById('variant_selection_section');
		if (!element) return;
		let desktopOffset = 127,
			mobileOffset = 76;
		if (isNewSelectPageDesktop) {
			desktopOffset = isHeadoutHost(host) ? 111 : 161;
		}
		if (isNewSelectPageMweb) {
			mobileOffset = isHeadoutHost(host) ? 76 : 109;
		}
		const offset = isDesktop ? desktopOffset : mobileOffset;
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
	}, [showClosestAvailable, inventory]);

	if (showLoading)
		return (
			<SkeletonLoader
				width='100%'
				height='3.375rem'
				borderRadius='0.375rem'
				className={css({
					margin: '0.25rem 0',
				})}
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
					<Link
						className='closest-availability'
						heavy={false}
						as='button'
						leadingIcon={
							<InfoCircle
								height={isDesktop ? '1rem' : '0.75rem'}
								width={isDesktop ? '1rem' : '0.75rem'}
							/>
						}
						linkType='oceanblue'
						data-qa-marker='language-closest-availability-cta'
						size='small'
						text={`${
							closestAvailable?.isFutureDate
								? intl.t('NEXT_AVAILABLE')
								: intl.t('PREV_AVAILABLE')
						} ${dayjs(
							closestAvailable?.closestAvailableStrDate,
						).format('MMMM DD')}`}
						onClick={clickHandler}
					/>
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
							{hasOtherPrices && intl.t('FROM') + ' '}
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
						{intl.t('SOLD_OUT')}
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
