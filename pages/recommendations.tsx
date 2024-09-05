import CrossSellAnalyticsProvider from 'Containers/mobile/crossSell/providers/Analytics';
import { RecommendationsPage } from 'Containers/mobile/crossSell/recommendationsPage';

import { CrossSellHeader } from 'Components/common/crossSell/pageHeader/CrossSellHeader';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const Recommendations = () => {
	return (
		<CrossSellAnalyticsProvider>
			<CrossSellHeader />
			<RecommendationsPage />
		</CrossSellAnalyticsProvider>
	);
};

Recommendations.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.RECOMMENDATIONS));
	return {};
};

export default Recommendations;
