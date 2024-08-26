import { useContext } from 'react';

import { AnalyticsContext } from '../../providers/Analytics';

export const useCrossSellAnalytics = () => {
	const context = useContext(AnalyticsContext);
	if (context === undefined) {
		throw new Error('Please use within CrossSellAnalyticsProvider');
	}
	return context;
};
