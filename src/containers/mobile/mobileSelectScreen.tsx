import React, { FC } from 'react';

import PageLoader from 'Components/common/pageLoader';
import { DateStrip } from 'Components/mobile/experimentalSelectScreen/dateStrip';
import { InfoSection } from 'Components/mobile/experimentalSelectScreen/infoSection';
import { ProductHeader } from 'Components/mobile/experimentalSelectScreen/productHeader';
import { VariantSection } from 'Components/mobile/experimentalSelectScreen/variants';

import { useVariantCard, VariantCardProvider } from 'Contexts/variantContext';

const MobileSelectScreen: FC = () => {
	const { isPriceFetchInProgress } = useVariantCard();
	if (isPriceFetchInProgress) return <PageLoader />;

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
