import { List } from 'immutable';
import { RESERVATION_TYPE } from 'Constants/constants';

export const getSortedOrderList = (orderList, activeTab) => {
	if (!orderList) return new List();

	const list =
		new List(
			orderList
				?.get('items')
				?.groupBy(x => x.get('id'))
				?.map(x => x?.first())
				?.valueSeq()
				?.filter(item => {
					const elapsed = item.get('elapsed');
					return activeTab === RESERVATION_TYPE.UPCOMING
						? !elapsed
						: elapsed;
				}),
		) || new List();

	const sortedList =
		list.size > 0 ? list.sortBy(item => item.get('time')) : new List();

	return sortedList?.reverse();
};
