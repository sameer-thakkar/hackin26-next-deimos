import type { TCollectionBasicInfo } from 'Zustand/entityTypes/collectionBasicInfo';

import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	collectionId: string;
	options?: RequestInit;
};

export const fetchCollectionBasicInfo = async ({
	collectionId,
	options = {},
}: TParams): Promise<TCollectionBasicInfo> => {
	const url = `${getApiCDNBaseUrlV2()}/api/v1/collection/${collectionId}/basic-info/`;

	return fetch(url, options).then(response => response.json());
};
