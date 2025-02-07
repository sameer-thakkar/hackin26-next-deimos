import { useCallback, useEffect, useState } from 'react';

import { isTourAvailableAtFilteredTime } from 'Utils/bookingFlowUtils';
import { filterAndRemovePolygons } from 'Utils/svgUtils';

export const useSeatmapData = (id: string, sortedSlotsProps: any[]) => {
	const [fetchedSvg, setFetchedSvg] = useState<string | null>(null);
	const [experimentalSeatSvg, setExperimentalSeatSvg] = useState<
		string | null
	>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const filterSvg = useCallback(
		(svgData: string) => {
			const filteredTourIds: string[] = [];
			sortedSlotsProps?.forEach((tourItem: any) => {
				const isAvailable = isTourAvailableAtFilteredTime(tourItem);
				if (isAvailable) {
					filteredTourIds.push(String(tourItem.tour.id));
				}
			});
			return filterAndRemovePolygons(svgData, filteredTourIds);
		},
		[sortedSlotsProps],
	);

	useEffect(() => {
		const fetchSvg = async () => {
			if (!id) return;
			setIsLoading(true);
			setError(null);
			try {
				const response = await fetch(
					`https://tourlandish.s3.amazonaws.com/lofi-seatmaps/lambda-generated-svg/${id}.svg`,
				);
				if (!response.ok) {
					throw new Error('Failed to fetch SVG');
				}
				const svgString = await response.text();
				setFetchedSvg(svgString);
			} catch (err) {
				setError(
					err instanceof Error ? err : new Error('Unknown error'),
				);
				setFetchedSvg(null);
			} finally {
				setIsLoading(false);
			}
		};

		fetchSvg();
	}, [id]);

	useEffect(() => {
		if (fetchedSvg) {
			const filteredSvg = filterSvg(fetchedSvg);
			setExperimentalSeatSvg(filteredSvg as any);
		}
	}, [filterSvg, fetchedSvg]);

	return { fetchedSvg, experimentalSeatSvg, filterSvg, isLoading, error };
};
