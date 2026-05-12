import {
	getCitiesMap,
	getCityCodes,
	getCurrentCity,
	getCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import type {
	TCityContext,
	TCityLookupContext,
	TCurrentCityContext,
	TStoreState,
	TZustandStore,
} from 'Zustand/type';

export const getZState = (
	zStore?: Pick<TZustandStore, 'getState'> | null,
): TStoreState | undefined => zStore?.getState?.();

export const selectCityContext = (state: TStoreState): TCityContext => ({
	currentCityCode: getCurrentCityCode(state),
	cities: getCitiesMap(state),
});

export const selectCurrentCityContext = (
	state: TStoreState,
): TCurrentCityContext => ({
	...selectCityContext(state),
	currentCity: getCurrentCity(state),
});

export const selectCityLookupContext = (
	state: TStoreState,
): TCityLookupContext => ({
	cities: getCitiesMap(state),
	cityCodes: getCityCodes(state),
});
