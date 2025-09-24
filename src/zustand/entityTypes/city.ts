import type { TCurrency } from 'Zustand/entityTypes/generics';

export type TCity = {
	id: number;
	cityCode: string;
	displayName: string;
	name: string;
	imageURL: string;
	tagLine?: string;
	phoneNumber?: string;
	smsNumber?: string;
	country: TCountry;
	discoverable: boolean;
	noIndex: boolean;
	timeZone: string;
	latitude: number;
	longitude: number;
	urlSlugs: Record<string, string>;
};

export type TCountry = {
	code: string;
	displayName: string;
	currency: TCurrency;
};
