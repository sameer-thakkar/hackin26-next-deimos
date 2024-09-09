/* eslint-disable no-console */
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import { useRouter } from 'next/router';
import cookies from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { ConfirmationScreen } from '@headout/aqua';

import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentCityCode, getSandboxID } from 'Utils/stateUtils';

import { changePage } from 'Actions/page';

import {
	CONFIRMATION_PAGE_EXPERIMENT_CITY_CODES,
	COOKIE,
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import fonts from 'Static/typography/fonts';

const ConfirmationPageWrapper = styled.div`
	.desktop-gift-banner {
		border-radius: 8px;
	}

	.aqua-html-content-section {
		color: #666;
		font-weight: 300;
		font-family: ${fonts.HALYARD.TEXT};

		p:first-of-type {
			margin-top: 0px;
		}

		p,
		li,
		a {
			@media (min-width: 600px) {
				font-size: 0.9375rem !important;
			}
			@media (max-width: 600px) {
				font-size: 0.875rem !important;
			}
		}

		li {
			line-height: 1.25rem;
			margin-bottom: 0.5rem;

			strong {
				display: inline;
			}
		}

		ul {
			list-style: initial;
			padding: 0 1.25rem;

			:not(:last-child) {
				margin-bottom: 1rem;
			}
		}

		p {
			line-height: 1.25rem;
			margin-bottom: 0.625rem;

			:last-child {
				margin-bottom: 0;
			}

			:first-child > strong {
				margin-top: 0.5rem;
			}

			strong {
				display: inline;
			}
		}

		strong {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.0375rem;
			display: block;
			margin-top: 1.5rem;
			margin-bottom: 0.625rem;

			+ br {
				display: none;
			}
		}

		a {
			text-decoration: underline;
		}

		div {
			max-width: 55rem;
			align-self: stretch;
		}
	}

	.slide-in-aqua {
		@media (min-width: 600px) {
			transform: translateX(0%);
		}
		@media (max-width: 600px) {
			transform: translateY(0%);
		}
	}

	.slide-out-aqua {
		@media (min-width: 600px) {
			transform: translateX(100%);
		}
		@media (max-width: 600px) {
			transform: translateY(100%);
		}
	}
`;

const isMobile = !PlatformUtils.isDesktop();

const ConfirmationPage = () => {
	const router = useRouter();
	const { piid, showPaymentDetails, trackConversion } = router.query;
	const [multiCityVariant, setMultiCityVariant] = useState('');
	const [crossSellExperimentVariant, setCrossSellExperimentVariant] =
		useState<'Control' | 'Treatment' | undefined>(undefined);
	const { currentCityCode, hsid } = useSelector(state => ({
		currentCityCode: getCurrentCityCode(state),
		hsid: getSandboxID(state),
	}));

	useEffect(() => {
		router.beforePopState(() => {
			router.replace('/');
			return false;
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (hsid && hsid !== HSID_DEFAULT_VALUE) {
			const experimentVariant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.CROSS_SELL_EXPERIMENT,
				hsid,
				true,
			);

			if (
				experimentVariant === 'Control' ||
				experimentVariant === 'Treatment'
			) {
				setCrossSellExperimentVariant(experimentVariant);
			}
		}
	}, [hsid]);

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

	const showPaymentSuccessfulScreen =
		showPaymentDetails && typeof showPaymentDetails === 'string'
			? JSON.parse(showPaymentDetails)
			: false;
	const trackConversionBooleanValue =
		trackConversion && typeof trackConversion === 'string'
			? JSON.parse(trackConversion)
			: false;

	return (
		<ConfirmationPageWrapper>
			<Head>
				<title>{strings.CONFIRMATION_PAGE_TITLE}</title>
			</Head>
			<ConfirmationScreen
				// @ts-ignore
				piid={piid}
				showPaymentSuccessfulScreen={showPaymentSuccessfulScreen}
				multiCityVariant={multiCityVariant}
				trackConversion={trackConversionBooleanValue}
				confProximityExperimentVariant={'CONTROL'}
				crossSellExperimentVariant={crossSellExperimentVariant}
			/>
			{isMobile ? <WhyHeadoutStripMobile /> : null}
		</ConfirmationPageWrapper>
	);
};

ConfirmationPage.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.ORDER_CONFIRMATION));
	return {};
};

export default ConfirmationPage;
