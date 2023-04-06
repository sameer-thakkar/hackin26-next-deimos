// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import groupBy from 'lodash.groupby';

import { RESERVATION_TYPE } from 'Constants/constants';

export const getSortedOrderList = (orderList: any, activeTab: any) => {
	if (!orderList) return [];

	const list = Object.values(groupBy(orderList?.items, 'id'))
    ?.map(x => (x as any)?.[0])
    ?.filter(item => {
    const elapsed = item?.elapsed;
    return activeTab === RESERVATION_TYPE.UPCOMING
        ? !elapsed
        : elapsed;
}) || [];

	const sortedList =
		list.length > 0 ? list.sort((rA, rB) => rA?.time - rB.time) : [];

	return sortedList?.reverse();
};
