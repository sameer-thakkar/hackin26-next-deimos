import type { TCity } from 'Zustand/entityTypes/city';
import type { TStoreState } from 'Zustand/type';

export {
	getNearByCitiesMap,
	getNearByCityCodes,
} from 'Zustand/slices/nearByCities/utils';

type TCityUtilsState = Partial<TStoreState> | null | undefined;

export const getCurrentCityCode = (state: TCityUtilsState): string | null =>
	state?.currentCityCode ?? null;

export const getCitiesMap = (state: TCityUtilsState): Record<string, TCity> =>
	state?.cities ?? {};

export const getCityCodes = (state: TCityUtilsState): string[] =>
	state?.cityCodes ?? [];

export const getDiscoverableCityCodes = (state: TCityUtilsState): string[] =>
	state?.discoverableCityCodes ?? [];

export const getTotalCitiesCount = (state: TCityUtilsState): number =>
	state?.totalCitiesCount ?? 0;

export const getFooterCitiesCount = (state: TCityUtilsState): number =>
	state?.footerCitiesCount ?? 0;

export const getDiscoverableCitiesCount = (state: TCityUtilsState): number =>
	state?.discoverableCitiesCount ?? 0;

export const getCityByCode = (
	state: TCityUtilsState,
	code: string,
): TCity | undefined => getCitiesMap(state)[code];

export const getCityIdByCode = (
	state: TCityUtilsState,
	code: string,
): number | undefined => getCityByCode(state, code)?.id;

export const getCityCodeById = (
	state: TCityUtilsState,
	cityId: string | number,
): string | undefined =>
	getCityCodes(state).find(
		cityCode =>
			Number(getCityByCode(state, cityCode)?.id) === Number(cityId),
	);

export const getCurrentCity = (state: TCityUtilsState): TCity | undefined => {
	const currentCityCode = getCurrentCityCode(state);
	return currentCityCode ? getCitiesMap(state)[currentCityCode] : undefined;
};

export const getCurrentCityTimeZone = (
	state: TCityUtilsState,
): string | undefined => getCurrentCity(state)?.timeZone;

export const getCurrentCountryCode = (
	state: TCityUtilsState,
): string | undefined => getCurrentCity(state)?.country?.code;

export const getDestinationCurrencyCode = (
	state: TCityUtilsState,
): string | undefined => getCurrentCity(state)?.country?.currency?.code;

export const getRankedCitiesByKey = (
	state: TCityUtilsState,
	key: string,
): string[] => state?.rankedCityCodes?.[key] ?? [];
