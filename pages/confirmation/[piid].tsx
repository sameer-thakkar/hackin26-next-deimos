import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import { useRouter } from 'next/router';
import cookies from 'nookies';
import styled from 'styled-components';

import { ConfirmationScreen } from '@headout/aqua';

import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCurrentCityCode,
	getSandboxID,
	getUserCountryCode,
} from 'Utils/stateUtils';

import {
	CONFIRMATION_PAGE_EXPERIMENT_CITY_CODES,
	COOKIE,
	HSID_DEFAULT_VALUE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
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
	const hsid = useSelector(state => getSandboxID(state));
	const currentCityCode = useSelector(state => getCurrentCityCode(state));
	const countryCode = useSelector(state => {
		return getUserCountryCode(state).toLowerCase();
	});
	const [multiCityVariant, setMultiCityVariant] = useState('');
	const [isMultiCityExperimentTracked, setIsMultiCityExperimentTracked] =
		useState<boolean>(false);

	useEffect(() => {
		router.beforePopState(() => {
			router.replace('/');
			return false;
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (
			!hsid ||
			hsid === HSID_DEFAULT_VALUE ||
			isMultiCityExperimentTracked
		) {
			return;
		}

		const overrideToTreatmentFlow =
			cookies.get()[COOKIE.SANDBOX_ID] === 'nearby_city_treatment';
		if (overrideToTreatmentFlow) {
			setMultiCityVariant('Treatment');
			return;
		}

		if (
			currentCityCode &&
			CONFIRMATION_PAGE_EXPERIMENT_CITY_CODES.includes(currentCityCode)
		) {
			setMultiCityVariant(
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.MULTI_CITIES_CONFIRMATION,
					hsid,
				),
			);
			setIsMultiCityExperimentTracked(true);
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [hsid, currentCityCode]);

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
				userCountryCode={countryCode}
			/>
			{isMobile ? <WhyHeadoutStripMobile /> : null}
		</ConfirmationPageWrapper>
	);
};

export default ConfirmationPage;
