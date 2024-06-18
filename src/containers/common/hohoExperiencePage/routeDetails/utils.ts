type TStopsList = {
	stopName: string;
	stopLocation: string;
	attractionsCovered: string[];
};

export const extractStopsList = ({
	routeSectionsData,
}: {
	routeSectionsData: Record<string, any>[];
}): TStopsList[] => {
	return routeSectionsData?.reduce((acc: TStopsList[], currentObject) => {
		if (
			currentObject?.type !== 'START_LOCATION' &&
			currentObject?.type !== 'END_LOCATION'
		) {
			const {
				location: { latitude = 0, longitude = 0, placeId = '' } = {},
			} = currentObject || {};
			const stopData = {
				stopName: currentObject?.details?.name,
				stopLocation: `https://www.google.com/maps/search/?api=1&query=${latitude}%2C${longitude}&query_place_id=${placeId}`,
				attractionsCovered: currentObject?.childSections?.map(
					(section: Record<string, any>) => section?.details?.name,
				),
			};
			acc.push(stopData);
		}
		return acc;
	}, []);
};

export const getScrollPercentage = (percentage: number) => {
	let scrollPercentage = null;

	if (20 < percentage && percentage < 30) {
		scrollPercentage = 25;
	} else if (45 < percentage && percentage < 55) {
		scrollPercentage = 50;
	} else if (70 < percentage && percentage < 80) {
		scrollPercentage = 75;
	} else if (90 < percentage && percentage < 100) {
		scrollPercentage = 90;
	}

	return scrollPercentage;
};
