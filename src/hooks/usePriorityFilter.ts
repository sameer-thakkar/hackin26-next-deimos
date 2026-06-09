import { useMemo } from 'react';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getPropertyTypeToPropertyValueMap } from 'Utils/additionaPropertyUtils';
import { isPropertySelectionFlow } from 'Utils/bookingUtils';
import { isGuidedTourFlow } from 'Utils/productUtils';
import { getProduct } from 'Utils/stateUtils';

import { TOUR_PROPERTIES } from 'Constants/constants';

const usePriorityFilter = ({ id }: { id: string | number }) => {
	const product = useAppSelector(state => getProduct(state, id));
	const { priorityFilterType, skipFilterSelection } = useMemo(() => {
		if (!isGuidedTourFlow(product) && !isPropertySelectionFlow(product)) {
			return { skipFilterSelection: true };
		}
		const filterTypeVsValueMap =
			getPropertyTypeToPropertyValueMap(product) ?? {};
		if (Object.keys(filterTypeVsValueMap).length === 0) return {};
		if (isGuidedTourFlow(product))
			return {
				priorityFilterType: TOUR_PROPERTIES.LANG,
				skipFilterSelection:
					!filterTypeVsValueMap[TOUR_PROPERTIES.LANG] ||
					filterTypeVsValueMap[TOUR_PROPERTIES.LANG].length === 0,
			};
		const [priorityFilterType] =
			Object.entries(filterTypeVsValueMap)?.reduce(
				(acc, curr) => {
					if (!acc || acc[1].length < curr[1].length) return curr;
					return acc;
				},
				['', []],
			) ?? [];
		return {
			priorityFilterType,
		};
	}, [product]);
	return { priorityFilterType, skipFilterSelection };
};

export default usePriorityFilter;
