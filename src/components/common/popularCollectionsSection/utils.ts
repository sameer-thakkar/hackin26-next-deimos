import type { RootStateOrAny } from 'react-redux';

import {
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsBySubcategoryId,
} from 'Utils/stateUtils';

export const getTopCollectionIds = (
	state: RootStateOrAny,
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
