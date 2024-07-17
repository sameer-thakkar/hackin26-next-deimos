import { useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
	commonProps,
	onTourSelectProps,
} from 'Components/common/langSelector/inteface';
import { LanguageListItem } from 'Components/common/langSelector/languageListItem';
import {
	LanguageSelectorList,
	SingleLanguage,
} from 'Components/common/langSelector/styles';

import { trackEvent } from 'Utils/analytics';
import {
	checkNonLanguageToursExist,
	getFilteredVariantList,
	getGuidedTourLanguageCode,
	getLanguageVsTourIdMapping,
	getVariantOrdering,
	hasSingleTimeSlot,
	isSingleDateProduct,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getListingPrice } from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrentLanguageCode,
	getLanguages,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { TIME, TOUR_PROPERTIES } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const LanguageList = ({
	id,
	onClosestAvailableClick,
	onTourClick,
	onDefaultTourNotAvailable,
	selectByDefault,
	languageSelected,
	showLoading,
	clearBookingObjectOnLangChange,
	isDropdownOpen,
}: commonProps) => {
	const dispatch = useDispatch();

	const setClosestAvailableDate = useCallback(
		({ id, date }: { id: string; date: string }) => {
			dispatch(setBookingDate({ id, date }));
		},
		[dispatch],
	);

	const {
		selectedDate,
		inventoryData,
		pricing,
		product,
		selectedTourId,
		lang,
		languages,
		booking: { language },
	} = useSelector(state => ({
		selectedDate: getSelectedDate(state, id),
		selectedVariantId: getSelectedVariantId(state, id),
		selectedTourId: getSelectedTourId(state, id),
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		inventoryData: getCalendarInventories(state, id),
		lang: getCurrentLanguageCode(state),
		languages: getLanguages(state),
		booking: getBooking(state, id),
	}));
	const { currency } = pricing ?? {};
	const languageVsTourIdMapping = getLanguageVsTourIdMapping(pricing);

	const { sortedVariantList } = useMemo(() => {
		if (!pricing) return { sortedVariantList: [] };
		const variantList = getFilteredVariantList({
			pricing,
			selectedDate,
			inventoryData,
			filterAdditionalProperty: TOUR_PROPERTIES.LANG,
		});
		const sortedVariantList = getVariantOrdering({
			pricing,
			variantList,
			selectedDate,
			lang: languages.filter(
				(language: any) => language?.code === lang,
			)[0]?.code,
		}).filter((tour: any) => !tour.hasDuplicateProperty);
		return { sortedVariantList };
	}, [inventoryData, lang, languages, pricing, selectedDate, language]);

	const onTourSelect = ({
		tourId,
		variantId,
		scheduleInventory,
		isSelected,
		defaultSelection,
		tourObj,
		isNextAvailable,
		userTriggered,
	}: onTourSelectProps) => {
		const lang = getGuidedTourLanguageCode(tourObj);

		onTourClick?.(lang, userTriggered);
		if (isSelected) return;
		const { startTime, startDate } = scheduleInventory || {};
		const { inventoryMap } = pricing;
		const isSingleTimeSlot = hasSingleTimeSlot(
			inventoryMap,
			startDate,
			tourId,
		);
		const isSingleLanguageVariant =
			languageVsTourIdMapping[lang].length === 1 &&
			!checkNonLanguageToursExist(pricing);
		trackEvent({
			eventName: 'Variant Filter Applied',
			[ANALYTICS_PROPERTIES.FILTER_NAME]: 'Language',
			[ANALYTICS_PROPERTIES.FILTER_VALUE]: lang,
			[ANALYTICS_PROPERTIES.NO_OF_TOURS]:
				languageVsTourIdMapping[lang].length,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: isNextAvailable
				? 'Availability CTA'
				: 'Default',
		});
		if (isSingleLanguageVariant) {
			dispatch(
				setBookingTourId({
					id,
					tourId: parseInt(tourId, 10),
					defaultSelection,
				}),
			);
			dispatch(
				setBookingVariantId({
					id,
					variantId: Number(variantId),
					defaultSelection,
				}),
			);
			if (
				!isSingleDateProduct(inventoryMap) &&
				!isSingleTimeSlot &&
				!defaultSelection &&
				hasMultipleAvailableVariants(product)
			) {
				dispatch(setBookingTime({ id, time: null }));
			} else if (isSingleTimeSlot) {
				dispatch(
					setBookingSlot({
						id,
						pricing,
						tourId: parseInt(tourId, 10),
						time: startTime,
					}),
				);
			}
		} else if (clearBookingObjectOnLangChange) {
			if (isSingleTimeSlot) {
				dispatch(setBookingTime({ id, time: startTime }));
			} else if (!defaultSelection)
				dispatch(setBookingTime({ id, time: null }));
			dispatch(
				setBookingTourId({
					id,
					tourId: null,
					defaultSelection,
				}),
			);
			dispatch(
				setBookingVariantId({
					id,
					variantId: null,
					defaultSelection,
				}),
			);
		}
	};

	const handleNonAvailableTour = useCallback(
		(closestAvailableStrDate: string, lang: string) => {
			onClosestAvailableClick();
			if (selectedDate !== closestAvailableStrDate) {
				const selectedDateObj = new Date(selectedDate);
				const closestDateObj = new Date(closestAvailableStrDate);
				const leadTime =
					(closestDateObj.getTime() - selectedDateObj.getTime()) /
					TIME.IN_DAYS;
				trackEvent({
					eventName: 'Variant Card CTA Clicked',
					[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: id,
					[ANALYTICS_PROPERTIES.FILTER_NAME]: 'Language',
					[ANALYTICS_PROPERTIES.FILTER_VALUE]: lang,
					[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]: Math.floor(leadTime),
				});
				setClosestAvailableDate({
					id,
					date: closestAvailableStrDate,
				});
			}
		},
		[id, onClosestAvailableClick, selectedDate, setClosestAvailableDate],
	);

	useLayoutEffect(() => {
		const selectedTourLanguage = getGuidedTourLanguageCode(
			pricing?.tourMap?.[selectedTourId]?.[0],
		);

		if (
			sortedVariantList &&
			selectedTourLanguage !== languageSelected &&
			(selectByDefault || sortedVariantList.length === 1)
		) {
			const defaultLanguage =
				(selectedTourLanguage || languageSelected) ??
				getGuidedTourLanguageCode(sortedVariantList[0].tour);

			const filteredTourList = sortedVariantList.filter(
				(tour: any) =>
					getGuidedTourLanguageCode(tour.tour) === defaultLanguage,
			);
			const {
				tourId,
				variantId,
				scheduleInventory,
				isAvailable,
				tour: tourObj,
			} = filteredTourList[0];
			if (isAvailable || selectByDefault)
				onTourSelect({
					tourId,
					variantId,
					scheduleInventory,
					defaultSelection: true,
					tourObj,
				});
			else onDefaultTourNotAvailable?.();
		}
	}, [sortedVariantList]);

	useEffect(() => {
		if (showLoading) return;
		trackEvent({
			eventName: 'Variants Viewed',
			Values: sortedVariantList.map((variant: any) => {
				const tourLang = getGuidedTourLanguageCode(variant.tour);
				const isAvailable = variant.isAvailable;
				return {
					'Variant Name': tourLang,
					'Is Available': Boolean(isAvailable),
				};
			}),
		});
	}, [isDropdownOpen, showLoading]);

	useEffect(() => {
		if (!languageSelected) return;
		const selectedTour = sortedVariantList.filter(
			(tour: any) =>
				getGuidedTourLanguageCode(tour.tour) === languageSelected,
		)[0];
		if (!selectedTour.isAvailable && !selectByDefault) onTourClick?.(null);
	}, [selectedDate]);

	if (sortedVariantList.length === 1)
		return (
			<SingleLanguage data-qa-marker='single-language-banner'>
				<div
					className='label'
					data-qa-marker='single-language-banner-label'
				>
					{strings.AVAILABLE_ONLY_IN_LANGUAGE}
				</div>
				<div
					className='language-name'
					data-qa-marker='single-language-banner-language'
				>
					{
						strings.GUIDED_TOUR_LANGUAGES[
							getGuidedTourLanguageCode(sortedVariantList[0].tour)
						]
					}
				</div>
			</SingleLanguage>
		);

	return (
		<LanguageSelectorList data-qa-marker='guided-tour-language-selection-list'>
			{sortedVariantList.map((variant: any, idx: any) => {
				const tourLang = getGuidedTourLanguageCode(variant.tour);
				return (
					<LanguageListItem
						isOpenDated={isTourGroupOpenDated(product)}
						currency={currency}
						tourObj={variant}
						showLoading={showLoading}
						showBorder={
							idx < sortedVariantList.length &&
							idx > 0 &&
							tourLang !== languageSelected &&
							getGuidedTourLanguageCode(
								sortedVariantList[idx - 1].tour,
							) !== languageSelected
						}
						handleNonAvailableTour={handleNonAvailableTour}
						key={`${variant.name}-${variant.variantId}-${variant.tourId}`}
						onTourSelect={onTourSelect}
						id={id}
						isSelected={tourLang === languageSelected}
					/>
				);
			})}
		</LanguageSelectorList>
	);
};
