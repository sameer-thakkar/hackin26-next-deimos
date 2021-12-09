import groupBy from 'lodash.groupby';
import { RESERVATION_TYPE } from 'Constants/constants';

export const getSortedOrderList = (orderList, activeTab) => {
	if (!orderList) return [];

	const list = groupBy(orderList?.items, 'id')
			?.map(x => x?.[0])
			?.filter(item => {
				const elapsed = item?.elapsed;
				return activeTab === RESERVATION_TYPE.UPCOMING
					? !elapsed
					: elapsed;
			}) || [];

	const sortedList =
		list.length > 0 ? list.sortBy(item => item?.time) : [];

	return sortedList?.reverse();
};
