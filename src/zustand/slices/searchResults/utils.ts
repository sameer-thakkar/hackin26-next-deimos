import { WORLD_WIDE_CITY_CODE } from 'Constants/constants';

export const isWorldwideCityCode = (cityCode?: string | null): boolean =>
	!cityCode || cityCode.toLowerCase() === WORLD_WIDE_CITY_CODE;
