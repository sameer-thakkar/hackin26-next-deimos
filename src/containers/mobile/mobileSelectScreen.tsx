import React, { FC } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { DateStrip } from 'Components/mobile/experimentalSelectScreen/dateStrip';
import { SelectPageHeader } from 'Components/mobile/experimentalSelectScreen/header';
import { InfoSection } from 'Components/mobile/experimentalSelectScreen/infoSection';
import { VariantSection } from 'Components/mobile/experimentalSelectScreen/variants';

import { VariantCardProvider } from 'Contexts/variantContext';

type TProps = {
	isRouteToRecommendationsPage?: boolean;
};

const MobileSelectScreen = ({ isRouteToRecommendationsPage }: TProps) => {
	return (
		<MobileSelectScreenContainer>
			<SelectPageHeader />
			<DateStrip />
			<VariantSection
				isRouteToRecommendationsPage={isRouteToRecommendationsPage}
			/>
			<InfoSection />
		</MobileSelectScreenContainer>
	);
};

export const MobileSelectScreenWrapper = ({
	isRouteToRecommendationsPage,
}: TProps) => (
	<VariantCardProvider isCrossSell={false}>
		<MobileSelectScreen
			isRouteToRecommendationsPage={isRouteToRecommendationsPage}
		/>
	</VariantCardProvider>
);

const MobileSelectScreenContainer = styled.div`
	&:has(.select-page-info-box) {
		padding-bottom: 2rem;
	}
`;
