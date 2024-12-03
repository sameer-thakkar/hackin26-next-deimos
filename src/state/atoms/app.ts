import { atom } from 'jotai';

import { GLOBAL_CITY_CODE, PAGE_TYPE } from 'Constants/constants';

export type TAppAtom = {
	cityCode: string;
	currentPage: string;
	isMobile: boolean;
	isBot?: boolean;
};

export const appAtom = atom<TAppAtom>({
	cityCode: GLOBAL_CITY_CODE,
	currentPage: PAGE_TYPE.HOME,
	isMobile: false,
	isBot: false,
});
