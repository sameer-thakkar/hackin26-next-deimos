import type { TProductCard } from '@headout/espeon/types';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	tourGroupId: string;
	language?: string;
	currency?: string;
};

export const fetchProductCardById = async ({
	tourGroupId,
	language,
	currency,
}: TParams): Promise<{ result: TProductCard }> => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v6/tour-groups/${tourGroupId}/product-card/`;

	const url = addQueryParamsToUrl(baseUrl, {
		...(language && { language: language.toUpperCase() }),
		...(currency && { currency }),
	});

	const response = await fetch(url);
	return response.json();
};
