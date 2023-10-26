import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import { useRouter } from 'next/router';
import cookies from 'nookies';
import styled from 'styled-components';

import { ConfirmationScreen } from '@headout/aqua';

import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentCityCode } from 'Utils/stateUtils';

import {
	CONFIRMATION_PAGE_EXPERIMENT_CITY_CODES,
	COOKIE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const ConfirmationPageWrapper = styled.div`
	.desktop-gift-banner {
		border-radius: 8px;
	}
`;

const ConfirmationPage = () => {
	const router = useRouter();
	const { piid, showPaymentDetails } = router.query;
	const isMobile = !PlatformUtils.isDesktop();

	const currentCityCode = useSelector(state => getCurrentCityCode(state));
	const [multiCityVariant, setMultiCityVariant] = useState('');

	useEffect(() => {
		router.beforePopState(() => {
			router.replace('/');
			return false;
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (isMobile) return;

		const overrideToTreatmentFlow =
			cookies.get()[COOKIE.SANDBOX_ID] === 'nearby_city_treatment';

		if (
			(currentCityCode &&
				CONFIRMATION_PAGE_EXPERIMENT_CITY_CODES.includes(
					currentCityCode,
				)) ||
			overrideToTreatmentFlow
		) {
			setMultiCityVariant('Treatment');
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [currentCityCode]);

	return (
		<ConfirmationPageWrapper>
			<Head>
				<title>{strings.CONFIRMATION_PAGE_TITLE}</title>
			</Head>
			<ConfirmationScreen
				// @ts-ignore
				piid={piid}
				showPaymentSuccessfulScreen={Boolean(showPaymentDetails)}
				multiCityVariant={multiCityVariant}
			/>
			{isMobile ? <WhyHeadoutStripMobile /> : null}
		</ConfirmationPageWrapper>
	);
};

export default ConfirmationPage;
