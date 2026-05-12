import type { TStoreState } from 'Zustand/type';

export const getNearByCitiesMap = (
	state: TStoreState,
): Record<string, string[]> => state.nearByCities ?? {};

export const getNearByCityCodes = (
	state: TStoreState,
	cityCode: string,
): string[] => state.nearByCities?.[cityCode] ?? [];
