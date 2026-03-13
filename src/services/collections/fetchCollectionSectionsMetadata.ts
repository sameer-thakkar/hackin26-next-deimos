import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	collectionId: string;
	language?: string;
	currency?: string;
};

export type TSectionMetadataResponse = {
	result: {
		sections: TSectionMetadata[];
	};
};

export type TEntityType =
	| 'CATEGORY'
	| 'SUBCATEGORY'
	| 'COLLECTION'
	| 'MORE_SHOWS'
	| 'TOP_SHOWS';

export type TSectionMetadata = {
	name: string;
	displayName: string;
	icon?: string;
	endpoint: string;
	entityType: TEntityType;
	entityId: number | null;
};

/**
 * Fetches collection sections metadata from the v2 API.
 * This returns section information for building section tabs carousel.
 */
export const fetchCollectionSectionsMetadata = async ({
	collectionId,
	language,
	currency,
}: TParams): Promise<TSectionMetadataResponse> => {
	const baseUrl = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v2/collections/${collectionId}/sections-metadata`;

	const url = addQueryParamsToUrl(baseUrl, {
		...(language && { language: language.toUpperCase() }),
		...(currency && { currency }),
	});

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
