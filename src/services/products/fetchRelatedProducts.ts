import type { TProductCard } from '@headout/espeon/types';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	tourGroupId: string | number;
	language?: string;
	currency?: string;
	options?: RequestInit;
	state?: any;
};

export const fetchRelatedProducts = async ({
	tourGroupId,
	language,
	currency,
	options = {},
	state,
}: TParams): Promise<{ result: { relatedProducts: TProductCard[] } }> => {
	const baseUrl = `${getApiCDNBaseUrlV2({
		state,
	})}/api/v6/tour-groups/${tourGroupId}/related-products`;

	const url = addQueryParamsToUrl(baseUrl, {
		...(language && { language: language.toUpperCase() }),
		...(currency && { currency }),
	});

	const response = await fetch(url, options);
	return response.json();
};
