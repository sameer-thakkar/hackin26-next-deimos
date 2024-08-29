import CrossSellAnalyticsProvider from 'Containers/mobile/crossSell/providers/Analytics';
import { RecommendationsPage } from 'Containers/mobile/crossSell/recommendationsPage';

import { CrossSellHeader } from 'Components/common/crossSell/pageHeader/CrossSellHeader';
import { ErrorBoundary } from 'Components/common/errorBoundary';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const Recommendations = () => {
	return (
		<ErrorBoundary label='Cross Sell Page'>
			<CrossSellAnalyticsProvider>
				<CrossSellHeader />
				<RecommendationsPage />
			</CrossSellAnalyticsProvider>
		</ErrorBoundary>
	);
};

Recommendations.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.RECOMMENDATIONS));
	return {};
};

export default Recommendations;
