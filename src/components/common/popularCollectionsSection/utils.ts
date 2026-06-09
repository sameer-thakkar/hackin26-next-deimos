import {
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsBySubcategoryId,
} from 'Utils/stateUtils';

import type { TRootState } from 'ReduxTypes/rootState';

export const getTopCollectionIds = (
	state: TRootState,
	{ collectionsIds, subcategoryId, categoryId, cityCode }: any,
) => {
	return (
		collectionsIds ||
		(subcategoryId &&
			getCollectionCardIdsBySubcategoryId(state, subcategoryId)) ||
		(categoryId && getCollectionCardIdsByCategoryId(state, categoryId)) ||
		(cityCode && getCollectionCardIdsByCityCode(state, cityCode)) ||
		[]
	);
};
