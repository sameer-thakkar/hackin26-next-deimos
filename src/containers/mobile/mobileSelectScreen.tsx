import React, { FC } from 'react';

import { DateStrip } from 'Components/mobile/experimentalSelectScreen/dateStrip';
import { SelectPageHeader } from 'Components/mobile/experimentalSelectScreen/header';
import { InfoSection } from 'Components/mobile/experimentalSelectScreen/infoSection';
import { VariantSection } from 'Components/mobile/experimentalSelectScreen/variants';

import { VariantCardProvider } from 'Contexts/variantContext';

const MobileSelectScreen: FC = () => {
	return (
		<>
			<SelectPageHeader />
			<DateStrip />
			<VariantSection />
			<InfoSection />
		</>
	);
};

export const MobileSelectScreenWrapper: FC<
	React.PropsWithChildren<unknown>
> = () => (
	<VariantCardProvider>
		<MobileSelectScreen />
	</VariantCardProvider>
);
