import {
	BOOKING_FLOW_TYPE,
	CHECKOUT_SECTIONS,
	FLEXIBLE_START_TIME,
	INFORMATION_BANNER_TYPE,
	PRODUCT_TAG_TYPE,
} from 'Constants/constants';
import { isComboVariant } from 'Utils/bookingFlowUtils';
import { ifIntersectionBetweenArraysExists } from './gen';
import {
	isDiscountedFuturesProduct as isDiscountedFuturesProductfromProductUtils,
	isGiftCreditProduct as isGiftCreditProductfromProductUtils,
	isSelfCreditProduct as isSelfCreditProductfromProductUtils,
} from './productUtils';

const EXCLUDED_PRODUCT_TAGS = {
	[CHECKOUT_SECTIONS.PAX_SELECTION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
	],
	[CHECKOUT_SECTIONS.USER_DETAILS_SECTION.SUB_TEXT]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
	],
	[CHECKOUT_SECTIONS.USER_DETAILS_SECTION.USER_FIELDS_PLACEHOLDER]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
	],
	[CHECKOUT_SECTIONS.PROMO_CODE_SECTION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
		PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES,
	],
	[CHECKOUT_SECTIONS.FOOTER_SUBSCRIPTION_SECTION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
	],
	[CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.DATE_TIME_SECTION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
		PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES,
	],
	[CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.TOUR_INFO]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
	],
	[CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.BOOSTER_SECTION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
	],
	[CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.PAX_INFORMATION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
	],
	[CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.SUBSCRIPTION_SECTION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
	],
	[CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.CASHBACK_SECTION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
		PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES,
	],
	[CHECKOUT_SECTIONS.CREDITS_TERM_AND_CONDITION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
	],
};
export const getCheckoutInfoBannerType = ({ productTags }) => {
	const isSelfCreditProduct =
		isSelfCreditProductfromProductUtils(productTags);
	const isGiftCreditProduct =
		isGiftCreditProductfromProductUtils(productTags);
	const isDiscountedFuturesProduct =
		isDiscountedFuturesProductfromProductUtils(productTags);

	let type = INFORMATION_BANNER_TYPE.CANCELLATION_INFO;
	if (isSelfCreditProduct) {
		type = INFORMATION_BANNER_TYPE.SELF_CREDITS;
	} else if (isGiftCreditProduct) {
		type = INFORMATION_BANNER_TYPE.GIFT_CREDITS;
	} else if (isDiscountedFuturesProduct) {
		type = INFORMATION_BANNER_TYPE.DISCOUNTED_FUTURES;
	}
	return type;
};

export const ifProductHaveValidTags = (productTags, excludedProductTags) =>
	!ifIntersectionBetweenArraysExists(productTags, excludedProductTags);

export const getExcludedProductTagsForType = type =>
	EXCLUDED_PRODUCT_TAGS[type];

export const showPaxSelectionElement = ({ productTags, flowType }) =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(CHECKOUT_SECTIONS.PAX_SELECTION),
	) && flowType !== BOOKING_FLOW_TYPE.SEATMAP;

export const showUserDetailsSubtextElement = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.USER_DETAILS_SECTION.SUB_TEXT,
		),
	);

export const showPromoCodeSection = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(CHECKOUT_SECTIONS.PROMO_CODE_SECTION),
	);

export const showFooterSubscriptionSection = ({ productTags }) =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.FOOTER_SUBSCRIPTION_SECTION,
		),
	);

export const showCreditsTermsAndCondition = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.CREDITS_TERM_AND_CONDITION,
		),
	);

export const showUserFieldsPlaceholder = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.USER_DETAILS_SECTION.USER_FIELDS_PLACEHOLDER,
		),
	);

export const showDateTimeOnBookingSummary = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.DATE_TIME_SECTION,
		),
	);

export const showBoosterOnBookingSummary = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.BOOSTER_SECTION,
		),
	);

export const showPaxInfoOnBookingSummary = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.PAX_INFORMATION,
		),
	);

export const showTourInfoOnBookingSummary = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.TOUR_INFO,
		),
	);

export const showSubscriptionSectionOnBookingSummary = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.SUBSCRIPTION_SECTION,
		),
	);

export const showCashbackOnBookingSummary = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(
			CHECKOUT_SECTIONS.BOOKING_SUMMARY_CARD.CASHBACK_SECTION,
		),
	);

export const getTourTimeFromInventory = ({
	pricing,
	tourId,
	selectedTourDate,
	selectedTourTime,
}) => {
	return selectedTourTime === FLEXIBLE_START_TIME
		? pricing?.inventoryMapByTourDate?.[tourId]?.[selectedTourDate]?.[0]
				?.startTime
		: selectedTourTime;
};

export const getCheckoutMetadataRequestObject = ({ booking, pricing }) => {
	const {
		id,
		selectedTourId,
		selectedVariantId,
		selectedTime,
		selectedDate,
	} = booking;
	const comboSelections = booking?.comboSelections ?? {};
	const requestArray = [];

	if (isComboVariant(pricing, selectedVariantId)) {
		Object.keys(comboSelections).forEach(tourId => {
			const { selectedTourDate, selectedTourTime } =
				comboSelections?.[tourId] ?? {};
			requestArray.push({
				tourId: Number(tourId),
				date: selectedTourDate,
				time: getTourTimeFromInventory({
					pricing,
					tourId,
					selectedTourDate,
					selectedTourTime,
				}),
			});
		});
	} else {
		requestArray.push({
			tourId: Number(selectedTourId),
			date: selectedDate,
			time: getTourTimeFromInventory({
				pricing,
				tourId: selectedTourId,
				selectedTourDate: selectedDate,
				selectedTourTime: selectedTime,
			}),
		});
	}

	return { id, requestArray };
};
