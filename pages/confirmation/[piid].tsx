import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import { useRouter } from 'next/router';
import cookies from 'nookies';
import styled from 'styled-components';

import { ConfirmationScreen } from '@headout/aqua';

import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentCityCode } from 'Utils/stateUtils';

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

type TGiftboxExperimentVariants = 'Treatment' | 'Control' | undefined;

const ConfirmationPage = () => {
	const router = useRouter();
	const { piid, showPaymentDetails } = router.query;
	const isMobile = !PlatformUtils.isDesktop();

	const currentCityCode = useSelector(state => getCurrentCityCode(state));
	const [multiCityVariant, setMultiCityVariant] = useState('');
	const [giftboxVariant, setGiftboxVariant] =
		useState<TGiftboxExperimentVariants>(undefined); //no variant specified to avoid tracking if hsid is absent

	useEffect(() => {
		router.beforePopState(() => {
			router.replace('/');
			return false;
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		const cookie = cookies.get();
		const hsid = cookie[COOKIE.SANDBOX_ID];

		if (hsid && hsid !== HSID_DEFAULT_VALUE) {
			const giftboxExperimentVariant = getABTestingVariant(
				EXPERIMENT_NAMES.CONFIRMATION_GIFTBOX_EXPERIMENT_1,
				cookie,
				true, //no tracking required here, we have done it in aqua
			);

			const isTreatmentUser = giftboxExperimentVariant === 'Treatment';
			const isControlUser = giftboxExperimentVariant === 'Control';
			const isTreatmentFlowHSID = hsid === 'giftbox-treatment';

			if (isTreatmentUser || isTreatmentFlowHSID) {
				setGiftboxVariant('Treatment');
				return;
			}

			if (isControlUser) {
				setGiftboxVariant('Control');
				return;
			}
		}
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
				giftboxVariant={giftboxVariant}
			/>
			{isMobile ? <WhyHeadoutStripMobile /> : null}
		</ConfirmationPageWrapper>
	);
};

export default ConfirmationPage;
