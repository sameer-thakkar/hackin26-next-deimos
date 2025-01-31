import { useEffect } from 'react';

import usePageLoaded from 'Hooks/usePageLoaded';
import { trackEvent } from 'Utils/analytics';

const taskMap = {
	longtask: 500,
	'long-animation-frame': 100,
};

type TEntryTypes = keyof typeof taskMap;

export const usePerformanceMonitoring = (task: TEntryTypes) => {
	const isPageLoaded = usePageLoaded();

	useEffect(() => {
		if (
			typeof window === 'undefined' ||
			!window.PerformanceObserver ||
			!isPageLoaded
		) {
			return;
		}

		const processEntries = (list: PerformanceObserverEntryList) => {
			const entries = list.getEntries();
			const totalDuration = entries.reduce(
				(sum, entry) => sum + entry.duration,
				0,
			);

			if (totalDuration >= taskMap[task]) {
				trackEvent({
					eventName: 'Performance lag detected',
					task,
					entries,
				});
			}
		};

		const observer = new PerformanceObserver(processEntries);
		observer.observe({ entryTypes: Array.isArray(task) ? task : [task] });

		return () => observer?.disconnect();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isPageLoaded]);
};
