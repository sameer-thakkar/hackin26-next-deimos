import { useEffect, useState } from 'react';

import {
	FLUFFY_HIGH_LEADTIME_QUESTIONS,
	FLUFFY_LOW_LEADTIME_QUESTIONS,
} from 'Utils/sendbirdUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

export module MUserGeoLocationData {
	export interface IUserGeoLocationData {
		nearestCity: INearestCity;
		currentCountry: ICountry;
		currentCity: ICurrentCity;
	}

	export interface ICountry {
		code: string;
		displayName: string;
		currency: ICurrency;
	}

	export interface ICurrency {
		code: string;
		currencyName: string;
		symbol: string;
		localSymbol: string;
		precision: number;
		currency: string;
	}

	export interface ICurrentCity {
		cityCode: string;
		//add more as and when needed
	}
	export interface INearestCity {
		id: number;
		cityCode: string;
		displayName: string;
		imageURL: string;
		tagLine: string;
		phoneNumber: string;
		smsNumber: string;
		country: ICountry;
		discoverable: boolean;
		noIndex: boolean;
		timeZone: string;
		latitude: number;
		longitude: number;
		urlSlugs: null;
	}
}

//user geo location cache holder
const geoLocationCachedData = new Map<
	string,
	MUserGeoLocationData.IUserGeoLocationData
>();

const fetchUserGeoLocation = async (): Promise<
	MUserGeoLocationData.IUserGeoLocationData | undefined
> => {
	try {
		const url = `${getApiBaseUrl()}/api/v2/geolocate/city`;
		if (geoLocationCachedData.has(url)) {
			return geoLocationCachedData.get(url);
		}

		const geoLocationResponse = await fetch(url);
		const geoLocationData = await geoLocationResponse.json();

		geoLocationCachedData.set(url, geoLocationData);

		return geoLocationData;
	} catch (error) {
		return undefined;
	}
};

export const useFluffyPrompts = () => {
	const [isLoading, setIsLoading] = useState<boolean>(true);
	const [prompts, setPrompts] = useState<string[]>(
		FLUFFY_LOW_LEADTIME_QUESTIONS,
	);

	useEffect(() => {
		const checkAndSetHLTPrompts = async () => {
			try {
				const geoLocationData = await fetchUserGeoLocation();
				const currentCity = geoLocationData?.currentCity;
				if (currentCity && currentCity?.cityCode !== 'DUBAI') {
					setPrompts(FLUFFY_HIGH_LEADTIME_QUESTIONS);
				}
			} catch (error) {
				setPrompts(FLUFFY_LOW_LEADTIME_QUESTIONS);
			}

			setIsLoading(false);
		};

		checkAndSetHLTPrompts();
	}, []);

	return { prompts, isLoading };
};
