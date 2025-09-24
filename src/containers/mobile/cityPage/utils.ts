export const getProductListParamKey = (props: {
	entityType: string;
	entityId: string;
	sortType: string;
	filterType: string;
}) => {
	return `${props.entityType}-${props.entityId}-${props.sortType}-${props.filterType}`;
};
