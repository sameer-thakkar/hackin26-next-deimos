import { usePerformanceMonitoring } from 'hooks/usePerformanceMonitoring';

export const PerformanceMonitor = () => {
	usePerformanceMonitoring({
		task: 'longtask',
		triggeredBy: 'app',
	});

	return null;
};
