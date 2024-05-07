import React, { FC } from 'react';
import { useSelector } from 'react-redux';

import PageLoader from 'Components/common/pageLoader';
import { DateStrip } from 'Components/mobile/experimentalSelectScreen/dateStrip';
import { InfoSection } from 'Components/mobile/experimentalSelectScreen/infoSection';
import { ProductHeader } from 'Components/mobile/experimentalSelectScreen/productHeader';
import { VariantSection } from 'Components/mobile/experimentalSelectScreen/variants';

import { useVariantCard, VariantCardProvider } from 'Contexts/variantContext';
import { getPricing } from 'Utils/stateUtils';

const MobileSelectScreen: FC = () => {
	const { isPriceFetchInProgress, tgid, isSelectPage } = useVariantCard();
	const pricing = useSelector(state => getPricing(state, tgid));

	if (isPriceFetchInProgress || !pricing || !isSelectPage)
		return <PageLoader />;

	return (
		<>
			<ProductHeader />
			<DateStrip />
			<VariantSection />
			<InfoSection />
		</>
	);
};

export const MobileSelectScreenWrapper: FC = () => (
	<VariantCardProvider>
		<MobileSelectScreen />
	</VariantCardProvider>
);
