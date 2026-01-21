import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import { useRouter } from 'next/router';
import cookies from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { ConfirmationScreen } from '@headout/aqua';

import { PaymentSuccessModal } from 'Components/desktop/verificationPage';
import { ConfirmationPageLoader } from 'Components/desktop/verificationPage/confirmationPageLoader';
import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import { useConfirmationPageData } from 'Hooks/payment/confirmation/useConfirmationPageData';
import { isWhitelabel as isWhitelabelledHost } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getConfirmationPageExperimentBucket,
	getCurrentCityCode,
	getHost,
} from 'Utils/stateUtils';

import {
	CONFIRMATION_PAGE_EXPERIMENT_CITY_CODES,
	COOKIE,
} from 'Constants/constants';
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
	const { piid, trackConversion, showPaymentDetails } = router.query;
	const [multiCityVariant, setMultiCityVariant] = useState('');
	const currentCityCode = useSelector(state => getCurrentCityCode(state));
	const host = useSelector(getHost);
	const isFromMBs =
		isWhitelabelledHost({ host }) || (host ?? '').startsWith('book.');

	const { paymentMethod, skipAnimation, isLoading, amount, tgid } =
		useConfirmationPageData();

	useEffect(() => {
		router.beforePopState(() => {
			router.replace('/');
			return false;
		});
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
	}, [currentCityCode]);

	const showPaymentSuccessfulScreen =
		skipAnimation &&
		showPaymentDetails &&
		typeof showPaymentDetails === 'string'
			? JSON.parse(showPaymentDetails)
			: false;

	const trackConversionBooleanValue =
		trackConversion && typeof trackConversion === 'string'
			? JSON.parse(trackConversion)
			: false;

	const confirmationPageExperimentBucket = useSelector(state =>
		getConfirmationPageExperimentBucket(state),
	);

	if (isLoading) {
		return <ConfirmationPageLoader isLoading={!!isLoading} />;
	}

	return (
		<PaymentSuccessModal
			paymentMethod={paymentMethod}
			isFromMBs={isFromMBs}
			skipAnimation={skipAnimation}
			amount={amount}
			tgid={tgid}
		>
			<ConfirmationPageWrapper>
				<Head>
					<title>{strings.CONFIRMATION_PAGE_TITLE}</title>
				</Head>
				<ConfirmationScreen
					piid={piid as string}
					showPaymentSuccessfulScreen={showPaymentSuccessfulScreen}
					multiCityVariant={multiCityVariant}
					trackConversion={trackConversionBooleanValue}
					confProximityExperimentVariant='CONTROL'
					confirmationPageExperimentBucket={
						confirmationPageExperimentBucket
					}
					serviceName='Deimos'
				/>
				{isMobile ? <WhyHeadoutStripMobile /> : null}
			</ConfirmationPageWrapper>
		</PaymentSuccessModal>
	);
};

export default ConfirmationPage;
