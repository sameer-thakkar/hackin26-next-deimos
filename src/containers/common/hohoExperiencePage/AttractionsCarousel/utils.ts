import type { TAttractionsList } from './types';

export const extractAttractionsData = ({
	routeSectionsData,
}: {
	routeSectionsData: Record<string, any>[];
}): TAttractionsList[] => {
	const attractionsArr = routeSectionsData?.reduce(
		(acc: TAttractionsList[], currentObject) => {
			if (
				currentObject?.type !== 'START_LOCATION' &&
				currentObject?.type !== 'END_LOCATION'
			) {
				const parentAttraction = {
					name: currentObject?.details?.name,
					imageUrl: currentObject?.details?.mediaUrls?.[0],
					stopName: currentObject?.details?.name,
				};
				acc.push(parentAttraction);

				if (currentObject?.childSections?.length) {
					const nestedAttractions: (typeof parentAttraction)[] = [];
					currentObject.childSections.forEach(
						(section: Record<string, any>) => {
							if (
								acc.find(
									attraction =>
										attraction.name ===
										section?.details?.name
											?.trim?.()
											?.replace?.('\t', ''),
								)
							)
								return;

							nestedAttractions.push({
								name: section?.details?.name,
								imageUrl:
									section?.details?.mediaUrls?.[0] || '',
								stopName: currentObject?.details?.name,
							});
						},
					);
					acc = acc.concat(nestedAttractions);
				}
			}
			return acc;
		},
		[],
	);

	const attractionsMap = new Map(
		attractionsArr?.map((attraction: TAttractionsList) => [
			attraction.name.toLowerCase(),
			attraction,
		]),
	);
	return Array.from(attractionsMap.values()) as TAttractionsList[];
};
