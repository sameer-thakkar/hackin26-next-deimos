import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
	AdditionalProperty,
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
	getGuidedTourLanguageCodes,
	getLanguageVsTourIdMapping,
	getVariantOrdering,
	hasSingleTimeSlot,
	isSingleDateProduct,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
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
	setBookingGuideLanguage,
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
	const [languageFilters, setLanguageFilters] = useState<Map<string, object>>(
		new Map(),
	);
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
		lang,
		languages,
		booking: { guideLanguage },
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

		const additionalPropertyMap = sortedVariantList?.reduce(
			(map: any, tour: any) => {
				tour?.tour?.additionalPropertiesV2
					.filter(
						(item: AdditionalProperty) =>
							item.type === TOUR_PROPERTIES.LANG,
					)
					.forEach((item: AdditionalProperty) => {
						if (!map.has(item.value)) {
							map.set(item.value, tour);
						}
					});
				return map;
			},
			new Map(),
		);
		setLanguageFilters(additionalPropertyMap);
		return { sortedVariantList };
	}, [inventoryData, lang, languages, pricing, selectedDate]);

	const onTourSelect = ({
		tourId,
		variantId,
		scheduleInventory,
		isSelected,
		defaultSelection,
		isNextAvailable,
		userTriggered,
		lang,
	}: onTourSelectProps) => {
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
		if (!Array.from(languageFilters?.keys()).length) return;

		let selectedTourLanguage;

		if (guideLanguage) {
			selectedTourLanguage = guideLanguage;
		} else if (
			Array.from(languageFilters.keys()).includes(lang.toUpperCase())
		) {
			selectedTourLanguage = lang.toUpperCase();
		} else {
			selectedTourLanguage = Array.from(languageFilters?.keys())[0];
		}

		if (
			sortedVariantList &&
			selectedTourLanguage &&
			selectedTourLanguage !== languageSelected &&
			(selectByDefault || sortedVariantList.length === 1)
		) {
			const defaultLanguage = selectedTourLanguage || languageSelected;

			const filteredTourList = sortedVariantList.filter((tour: any) =>
				getGuidedTourLanguageCodes(tour.tour).includes(defaultLanguage),
			);
			const {
				tourId,
				variantId,
				scheduleInventory,
				isAvailable,
				tour: tourObj,
			} = filteredTourList[0];
			if (isAvailable && selectByDefault)
				onTourSelect({
					tourId,
					variantId,
					scheduleInventory,
					defaultSelection: true,
					tourObj,
					lang: selectedTourLanguage,
				});
			else onDefaultTourNotAvailable?.();
		}
	}, [sortedVariantList, guideLanguage, languageFilters, lang]);

	useEffect(() => {
		if (showLoading) return;
		trackEvent({
			eventName: 'Variants Viewed',
			Values: sortedVariantList.map((variant: any) => {
				const tourLang = guideLanguage;
				const isAvailable = variant.isAvailable;
				return {
					'Variant Name': tourLang,
					'Is Available': Boolean(isAvailable),
				};
			}),
		});
	}, [isDropdownOpen, showLoading, guideLanguage]);

	useEffect(() => {
		if (!languageSelected) return;
		const selectedTour = sortedVariantList.filter((tour: any) =>
			getGuidedTourLanguageCodes(tour.tour).includes(languageSelected),
		)[0];
		if (!selectedTour?.isAvailable && !selectByDefault) onTourClick?.(null);
	}, [selectedDate]);

	useEffect(() => {
		if (!id || Array.from(languageFilters?.keys())?.length !== 1) return;

		dispatch(
			setBookingGuideLanguage({
				id,
				guideLanguage: Array.from(languageFilters?.keys())[0],
			}),
		);
	}, [languageFilters, id, dispatch]);

	if (Array.from(languageFilters?.keys())?.length === 1) {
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
							Array.from(languageFilters?.keys())[0] as any
						]
					}
				</div>
			</SingleLanguage>
		);
	}
	return (
		<LanguageSelectorList data-qa-marker='guided-tour-language-selection-list'>
			{Array.from(languageFilters?.keys())?.map(
				(lang: string, idx: number) => {
					const variant = languageFilters.get(lang) as any;
					return (
						<LanguageListItem
							isOpenDated={isTourGroupOpenDated(product)}
							currency={currency}
							tourObj={variant}
							showLoading={showLoading}
							filterLanguage={lang}
							showBorder={
								idx < sortedVariantList.length &&
								idx > 0 &&
								lang !== guideLanguage &&
								getGuidedTourLanguageCodes(
									sortedVariantList[idx - 1].tour,
								).includes(lang)
							}
							handleNonAvailableTour={handleNonAvailableTour}
							key={`${variant?.tour?.variantName}-${variant?.variantId}-${variant?.tourId}-${idx}`}
							onTourSelect={onTourSelect}
							id={id}
							isSelected={lang === languageSelected}
						/>
					);
				},
			)}
		</LanguageSelectorList>
	);
};
