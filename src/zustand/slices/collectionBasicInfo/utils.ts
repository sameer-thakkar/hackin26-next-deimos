import type { TCollectionBasicInfo } from 'Zustand/entityTypes/collectionBasicInfo';
import type { TStoreState } from 'Zustand/type';

import type { TCollectionBasicInfoSliceState } from './types';

/**
 * Get collection basic info by ID
 */
export const getCollectionBasicInfoById = (
	state: TStoreState,
	id: string | number,
): TCollectionBasicInfo | undefined => {
	return state.collectionBasicInfo[String(id)];
};

/**
 * Get multiple collection basic infos by their IDs
 */
export const getCollectionBasicInfosByIds = (
	state: TStoreState,
	ids: (string | number)[],
): TCollectionBasicInfo[] => {
	return ids
		.map(id => state.collectionBasicInfo[String(id)])
		.filter((basicInfo): basicInfo is TCollectionBasicInfo => !!basicInfo);
};

/**
 * Get all collection basic infos
 */
export const getAllCollectionBasicInfos = (
	state: TStoreState,
): TCollectionBasicInfoSliceState['collectionBasicInfo'] => {
	return state.collectionBasicInfo;
};

/**
 * Check if collection basic info exists in state
 */
export const hasCollectionBasicInfo = (
	state: TStoreState,
	id: string | number,
): boolean => {
	return !!state.collectionBasicInfo[String(id)];
};
