import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	cityCode: string;
	secondaryCityCode?: string;
};

export const fetchCollectionsRankingByCity = async ({
	cityCode,
	secondaryCityCode,
}: TParams): Promise<{
	result: {
		collectionIds: Array<string>;
	};
}> => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v3/cities/${cityCode}/ranked-collections`;

	const url = addQueryParamsToUrl(baseUrl, {
		...(secondaryCityCode && { 'secondary-city': secondaryCityCode }),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
