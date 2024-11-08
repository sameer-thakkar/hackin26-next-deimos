export const getPropertyTypeToPropertyValueMap = (product: any) => {
	if (!product || !product.variants) return {};
	const tours = product.variants.flatMap((variant: any) => variant.tours);
	const additionalProperties = tours.flatMap(
		(tour: any) => tour.additionalPropertiesV2,
	);
	const res: Record<string, string[]> = additionalProperties.reduce(
		(acc: Record<string, string[]>, curr: any) => {
			if (!curr) return acc;
			if (!acc[curr.type]) {
				acc[curr.type] = [curr.value];
			} else if (acc[curr.type] && !acc[curr.type].includes(curr.value)) {
				acc[curr.type] = [...acc[curr.type], curr.value];
			}
			return acc;
		},
		{},
	);
	return res;
};
