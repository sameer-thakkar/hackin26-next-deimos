import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TPoi } from 'Zustand/entityTypes/poi';

import type {
	TPersonaTag,
	TQuickInfoPoint,
} from '@headout/espeon/components/PoiComponents/AboutPoiSection';

import { COLLECTION_DESC_TYPE } from 'Constants/constants';

import { PERSONA_TYPE } from './constants';

export type TAboutPoiData = {
	description: string;
	quickInfoPoints: TQuickInfoPoint;
	personaTags: TPersonaTag[];
};

/**
 * Converts collection personas to TPersonaTag format
 * @param personas - Array of personas from collection
 * @returns Array of TPersonaTag
 */
export const convertPersonasToPersonaTags = (
	personas?: Array<{ id: number; displayName: string; type: string }>,
): TPersonaTag[] => {
	if (!personas || personas.length === 0) {
		return [];
	}

	return personas.map(persona => ({
		id: persona.id,
		name: persona.displayName,
		type:
			persona.type === PERSONA_TYPE.INTEREST ||
			persona.type === PERSONA_TYPE.GROUP
				? persona.type
				: undefined,
	}));
};

/**
 * Finds description by type with fallback
 * @param descriptionsList - Array of descriptions
 * @param targetType - Target description type
 * @param fallbackType - Fallback description type
 * @returns Description string or undefined
 */
const findDescriptionByType = (
	descriptionsList?: Array<{ type: string; description: string }>,
	targetType?: string,
	fallbackType?: string,
): string | undefined => {
	if (!descriptionsList) return undefined;
	const collectionDesc = descriptionsList.find(
		obj => obj.type === targetType,
	);
	if (collectionDesc) {
		return collectionDesc.description;
	}
	return descriptionsList.find(obj => obj.type === fallbackType)?.description;
};

/**
 * Extracts about POI data from a single POI using TPoi from zustand
 * @param poi - POI object from zustand
 * @returns About POI data or null if POI is invalid
 */
export const extractAboutPoiDataFromPoi = (
	poi: TPoi | null | undefined,
): Omit<TAboutPoiData, 'personaTags'> | null => {
	if (!poi) {
		return null;
	}

	const { content } = poi;
	const { data } = content || {};
	const { description: descriptionsList, nickname } = data || {};
	const {
		architectedBy,
		architecturalStyle,
		expectedWaitTime,
		location,
		unescoYear,
		visitorsPerYear,
		yearOpened,
	} = poi;
	const { standard } = expectedWaitTime || {};
	const { address } = location || {};

	const aboutPoiDescription = findDescriptionByType(
		descriptionsList,
		COLLECTION_DESC_TYPE.COLLECTION_LANDING_PAGE,
		COLLECTION_DESC_TYPE.GENERAL,
	);

	if (!aboutPoiDescription) {
		return null;
	}

	const quickInfo: TQuickInfoPoint = {
		address,
		architectedBy,
		architecturalStyle,
		nickname,
		standardWaitTime: standard,
		unescoYear,
		visitorsPerYear,
		yearOpened,
	};

	return {
		description: aboutPoiDescription,
		quickInfoPoints: quickInfo,
	};
};

/**
 * Sorts persona tags by type (GROUP first, then INTEREST), limiting to 2 of each
 */
const sortPersonaTags = (personaTags: TPersonaTag[]) => {
	let groupCount = 0;
	let interestCount = 0;
	const MAX_TAGS_COUNT = 2;

	const filteredPersonaTags = personaTags.filter(tag => {
		if (tag.type === 'GROUP' && groupCount < MAX_TAGS_COUNT) {
			groupCount++;
			return true;
		}
		if (tag.type === 'INTEREST' && interestCount < MAX_TAGS_COUNT) {
			interestCount++;
			return true;
		}
		return false;
	});
	filteredPersonaTags.sort((a, b) => {
		if (a.type === 'GROUP' && b.type !== 'GROUP') {
			return -1;
		}
		if (a.type !== 'GROUP' && b.type === 'GROUP') {
			return 1;
		}
		return 0;
	});
	return filteredPersonaTags;
};

/**
 * Extracts about POI data from collection and POI
 * @param collection - Collection object from zustand
 * @param pois - Array of POIs from zustand
 * @returns Complete about POI data or null if data is invalid
 */
export const extractAboutPoiData = (
	collection: TCollection | null | undefined,
	pois: TPoi[],
): TAboutPoiData | null => {
	if (!pois || pois.length === 0) {
		return null;
	}

	// Use the first POI for about section data
	const firstPoi = pois[0];
	const poiData = extractAboutPoiDataFromPoi(firstPoi);

	if (!poiData) {
		return null;
	}

	// Get persona tags from collection and sort them
	const personaTags = convertPersonasToPersonaTags(collection?.personas);
	const personaTagsWithType = personaTags.filter(
		(tag): tag is TPersonaTag & { type: 'INTEREST' | 'GROUP' } =>
			tag.type === PERSONA_TYPE.INTEREST ||
			tag.type === PERSONA_TYPE.GROUP,
	);
	const sortedPersonaTags = sortPersonaTags(personaTagsWithType) || [];

	return {
		...poiData,
		personaTags: sortedPersonaTags,
	};
};
