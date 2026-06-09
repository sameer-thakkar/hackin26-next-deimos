import { useCallback, useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';

import Button from '@headout/aer/src/atoms/Button';
import { Link } from '@headout/eevee';
import ChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';
import Price from 'Components/common/price';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import type { VariantCardProps } from 'Components/mobile/languageVariantCardsSwipesheet/interface';
import {
	ReadMoreSection,
	VariantBody,
	VariantBodyLeftGroup,
	VariantCardWrapper,
} from 'Components/mobile/languageVariantCardsSwipesheet/styles';

import { Chevron } from 'Assets/commonSvgs';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import {
	cleanupVariantInfo,
	hasSingleTimeSlot,
	isSingleDateProduct,
} from 'Utils/bookingFlowUtils';
import { getHumanReadableDate } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getListingPrice } from 'Utils/pricingUtils';
import { getSavingsPercent, getSavingsString } from 'Utils/productUtils';
import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
} from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchPricingForRange } from 'Thunks/pricing';
import {
	setBookingDate,
	setBookingFilterValue,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES, SELECT_PAGE } from 'Constants/analytics';
import { CTA_TYPE, MWEB_DRAWER_TYPES } from 'Constants/constants';

export const VariantCard = ({
	tour,
	inventory,
	currency,
	hasOtherPrices,
	isAvailable,
	closestAvailable,
	isOpenDated,
	tourId,
	scheduleInventory,
	tgid,
	variantId,
	langSelected,
}: VariantCardProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const variantCardRef = useRef<HTMLDivElement | null>(null);

	const [isReadMoreOpen, toggleReadMore] = useState(false);

	const {
		pricing,
		booking: { selectedDate, selectedTourId, selectedVariantId },
		lang,
	} = useAppSelector(state => ({
		pricing: getPricing(state, tgid),
		booking: getBooking(state, tgid),
		lang: getCurrentLanguageCode(state),
	}));
	const isSelected =
		selectedTourId == tourId && selectedVariantId == variantId;
	const { variantInfo, name, variantName } = tour;
	const listingPrice = getListingPrice(inventory, currency, hasOtherPrices);
	const { originalPrice, finalPrice, currencyCode } = listingPrice || {};
	const savingsPercentage = getSavingsPercent({
		originalPrice,
		finalPrice,
	});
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
	const finalVariantInfo = cleanupVariantInfo(variantInfo);

	const setClosestAvailableDate = useCallback(
		({ id, date }: { id: string; date: string }) => {
			dispatch(setBookingDate({ id, date }));
		},
		[dispatch],
	);

	const onTourSelect = () => {
		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.DRAWER_TYPE]:
				MWEB_DRAWER_TYPES.VARIANTS_DRAWER,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: CTA_TYPE.SELECT,
			[ANALYTICS_PROPERTIES.TOUR_ID]: tourId,
			[ANALYTICS_PROPERTIES.VARIANT_ID]: variantId,
		});
		const { startTime, startDate } = scheduleInventory || {};
		dispatch(
			setBookingFilterValue({ id: tgid, filterValue: langSelected }),
		);
		if (!isSelected) {
			dispatch(
				setBookingTourId({
					id: tgid,
					tourId: tourId ? parseInt(tourId, 10) : null,
				}),
			);
			dispatch(
				setBookingVariantId({
					id: tgid,
					variantId: variantId ? Number(variantId) : null,
				}),
			);
			const { inventoryMap } = pricing;
			const isSingleTimeSlot = hasSingleTimeSlot(
				inventoryMap,
				startDate,
				tourId,
			);
			if (!isSingleDateProduct(inventoryMap) && !isSingleTimeSlot) {
				dispatch(setBookingTime({ id: tgid, time: null }));
			} else {
				dispatch(
					setBookingSlot({
						id: tgid,
						pricing,
						tourId: tourId ? parseInt(tourId, 10) : null,
						time: startTime,
					}),
				);
			}
		} else {
			dispatch(
				setBookingTourId({
					id: tgid,
					tourId: null,
				}),
			);
			dispatch(
				setBookingVariantId({
					id: tgid,
					variantId: null,
				}),
			);
			dispatch(setBookingTime({ id: tgid, time: null }));
		}
	};

	const handleNonAvailableTour = useCallback(
		(closestAvailableStrDate: string) => {
			trackEvent({
				eventName: 'Next Availability Clicked',
				tourGroupId: tgid,
			});
			notify.show({
				text: `${intl.t('VP_DATE_CHANGED')} ${
					selectedDate &&
					getHumanReadableDate(
						closestAvailableStrDate,
						lang,
						'MMMM DD',
					)
				}`,
				type: 'warning',
			});
			if (selectedDate !== closestAvailableStrDate) {
				setClosestAvailableDate({
					id: tgid,
					date: closestAvailableStrDate,
				});
			}
		},
		[tgid, selectedDate, setClosestAvailableDate, intl, lang],
	);

	useEffect(() => {
		if (showClosestAvailable && closestAvailable && !inventory) {
			dispatch(
				fetchPricingForRange({
					productId: tgid,
					variantId: variantId,
					lang: lang,
					fromDate: closestAvailable?.closestAvailableStrDate,
					shouldSkipEarlyReturn: true,
					toDate: dayjs(closestAvailable?.closestAvailableStrDate)
						.add(1, 'day')
						.format('YYYY-MM-DD'),
				}),
			);
		}
	}, [showClosestAvailable, closestAvailable, inventory]);

	useEffect(() => {
		if (!isSelected) return;
		variantCardRef.current?.scrollIntoView({
			block: 'center',
			behavior: 'smooth',
		});
	}, []);

	return (
		<VariantCardWrapper
			ref={variantCardRef}
			isSelected={isSelected}
			isUnavailable={!listingPrice || !isAvailable}
			data-qa-marker='swipe-sheet-variant-card-wrapper'
		>
			<div
				className='tour-name'
				data-qa-marker='swipe-sheet-variant-header'
			>
				<span data-qa-marker='swipe-sheet-variant-header-tour-name'>
					{variantName ?? name}
				</span>
				<Conditional if={!listingPrice && !showClosestAvailable}>
					<span
						className='sold-out-label'
						data-qa-marker='swipe-sheet-variant-sold-out'
					>
						{intl.t('SOLD_OUT')}
					</span>
				</Conditional>
			</div>
			<Conditional if={listingPrice || showClosestAvailable}>
				<VariantBody isAvailable={!showClosestAvailable}>
					<VariantBodyLeftGroup unavailable={!isAvailable}>
						<Conditional
							if={hasOtherPrices || scratchPriceAvailable}
						>
							<div
								className='scratch-price'
								data-qa-marker='swipe-sheet-variant-scratch-price'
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
						<div
							className='price-composition'
							data-qa-marker='swipe-sheet-variant-price'
						>
							<Price
								className='price'
								currencyCode={currencyCode}
								amount={finalPrice}
							/>
							<Conditional
								if={savingsPercentage >= 3 || savingsString}
							>
								<div
									className='save-booster-tag'
									data-qa-marker='swipe-sheet-variant-booster-tag'
								>
									{savingsString}
								</div>
							</Conditional>
						</div>
					</VariantBodyLeftGroup>
					<Button
						size='small'
						color='purps'
						variant={isSelected ? 'tertiary' : 'secondary'}
						data-qa-marker='swipe-sheet-variant-cta'
						width='min-content'
						disabled={Boolean(showClosestAvailable)}
						onClick={onTourSelect}
						text={capitalizeOnlyFirstLetter(
							showClosestAvailable
								? intl.t('NOT_AVAILABLE')
								: isSelected
								? intl.t('SELECTED')
								: intl.t('CMN_SELECT').toLowerCase(),
						)}
					/>
				</VariantBody>
				<Conditional if={showClosestAvailable}>
					<div>
						<Link
							heavy={false}
							as='button'
							leadingIcon={
								<Calendar
									height={
										PlatformUtils.isDesktop()
											? '1rem'
											: '0.75rem'
									}
									width={
										PlatformUtils.isDesktop()
											? '1rem'
											: '0.75rem'
									}
								/>
							}
							trailingIcon={
								<ChevronRight
									height={
										PlatformUtils.isDesktop()
											? '1rem'
											: '0.75rem'
									}
									width={
										PlatformUtils.isDesktop()
											? '1rem'
											: '0.75rem'
									}
								/>
							}
							linkType='oceanblue'
							size='regular'
							text={`${
								closestAvailable?.isFutureDate
									? intl.t('NEXT_AVAILABLE')
									: intl.t('PREV_AVAILABLE')
							} ${dayjs(
								closestAvailable?.closestAvailableStrDate,
							).format('MMMM DD')}`}
							onClick={() => {
								if (!closestAvailableStrDate) return;
								handleNonAvailableTour(closestAvailableStrDate);
								setTimeout(() => onTourSelect(), 0);
							}}
							className='closest-availability'
							data-qa-marker='swipe-sheet-variant-closest-availability-cta'
						/>
					</div>
				</Conditional>
			</Conditional>
			<ReadMoreSection isReadMoreOpen={isReadMoreOpen}>
				<div
					className='heading-wrapper'
					data-qa-marker='swipe-sheet-variant-read-more-cta'
					onClick={() => {
						trackEvent({
							eventName: 'Variant Card CTA Clicked',
							[ANALYTICS_PROPERTIES.CTA_TYPE]: isReadMoreOpen
								? 'Read Less'
								: 'Read More',
						});
						toggleReadMore(state => !state);
					}}
				>
					{capitalizeOnlyFirstLetter(
						isReadMoreOpen
							? intl.t('SHARED_AIRPORT_TRANSFER.READ_LESS')
							: intl.t('READ_MORE').toLowerCase(),
					)}
					<Chevron orientation={isReadMoreOpen ? 'up' : 'down'} />
				</div>
				<Conditional if={finalVariantInfo}>
					<div
						className='read-more-content'
						data-qa-marker='swipe-sheet-variant-read-more-content'
					>
						<ReactMarkdownRenderer markdown={finalVariantInfo} />
					</div>
				</Conditional>
			</ReadMoreSection>
		</VariantCardWrapper>
	);
};
