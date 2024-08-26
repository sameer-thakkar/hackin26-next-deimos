import { useEffect, useRef, useState } from 'react';

export const useConsistentLoadingState = (queryStates: boolean[]) => {
	const [isOverallLoading, setIsOverallLoading] = useState<boolean>(true);
	const prevQueryStates = useRef<boolean[]>(queryStates);

	useEffect(() => {
		const anyLoading = queryStates.some(state => state);
		if (anyLoading) {
			setIsOverallLoading(true);
		} else {
			// Check if all previous queries are settled
			if (prevQueryStates.current.every(state => !state)) {
				setIsOverallLoading(false);
			}
		}

		prevQueryStates.current = queryStates;
	}, [queryStates]);

	return isOverallLoading;
};
