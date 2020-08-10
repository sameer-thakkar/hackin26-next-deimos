import { ifIntersectionBetweenArraysExists } from './gen';
import { PRODUCT_TAG_TYPE, SELECT_SCREEN_SECTIONS } from 'Constants/constants';

const EXCLUDED_PRODUCT_TAGS = {
	[SELECT_SCREEN_SECTIONS.DATE]: [
		PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES,
		'ZENDESK',
	],
	[SELECT_SCREEN_SECTIONS.TIME]: [
		PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES,
		'ZENDESK',
	],
};

export const getExcludedProductTagsForType = type =>
	EXCLUDED_PRODUCT_TAGS[type];

export const ifProductHaveValidTags = (productTags, excludedProductTags) =>
	!ifIntersectionBetweenArraysExists(productTags, excludedProductTags);

export const showDateSectionOnSelectScreen = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(SELECT_SCREEN_SECTIONS.DATE),
	);

export const showTimeSectionOnSelectScreen = productTags =>
	ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(SELECT_SCREEN_SECTIONS.TIME),
	);
