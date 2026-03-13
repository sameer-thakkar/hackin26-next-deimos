import type { TCollectionBasicInfo } from 'Zustand/entityTypes/collectionBasicInfo';

import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	collectionId: string;
};

export const fetchCollectionBasicInfo = async ({
	collectionId,
}: TParams): Promise<TCollectionBasicInfo> => {
	const url = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v1/collection/${collectionId}/basic-info/`;
	const response = await fetch(url);
	const data = await response.json();

	return data;
};
