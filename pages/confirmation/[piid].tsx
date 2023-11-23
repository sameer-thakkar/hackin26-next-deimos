/* eslint-disable no-console */
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import { useRouter } from 'next/router';
import cookies from 'nookies';
import styled from 'styled-components';

import { ConfirmationScreen } from '@headout/aqua';

import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import { isWhitelabel } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentCityCode, getHost } from 'Utils/stateUtils';

import {
	BRAND_EXPERIMENT_EXEMPTED_CITIES,
	CONFIRMATION_PAGE_EXPERIMENT_CITY_CODES,
	COOKIE,
	HSID_DEFAULT_VALUE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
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
				font-size: 1.5rem !important;
			}
			@media (max-width: 600px) {
				font-size: 1.4rem !important;
			}
		}

		li {
			line-height: 2rem;
			margin-bottom: 0.8rem;

			strong {
				display: inline;
			}
		}

		ul {
			list-style: initial;
			padding: 0 2rem;

			:not(:last-child) {
				margin-bottom: 1.6rem;
			}
		}

		p {
			line-height: 2rem;
			margin-bottom: 1rem;

			:last-child {
				margin-bottom: 0;
			}

			:first-child > strong {
				margin-top: 0.8rem;
			}

			strong {
				display: inline;
			}
		}

		strong {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.06rem;
			display: block;
			margin-top: 2.4rem;
			margin-bottom: 1rem;

			+ br {
				display: none;
			}
		}

		a {
			text-decoration: underline;
		}

		div {
			max-width: 88rem;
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

const ConfirmationPage = () => {
	const router = useRouter();
	const { piid, showPaymentDetails } = router.query;
	const isMobile = !PlatformUtils.isDesktop();
	const cookie = cookies.get();
	const hsid = cookie['h-sid'];

	const { currentCityCode, host } = useSelector(state => {
		return {
			currentCityCode: getCurrentCityCode(state),
			host: getHost(state),
		};
	});
	const [multiCityVariant, setMultiCityVariant] = useState('');

	const [isHeadoutStampTreatment, setIsHeadoutStampTreatment] =
		useState(false);

	useEffect(() => {
		router.beforePopState(() => {
			router.replace('/');
			return false;
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		const isExemptedCity =
			currentCityCode &&
			BRAND_EXPERIMENT_EXEMPTED_CITIES?.includes(currentCityCode);

		if (
			hsid &&
			hsid !== HSID_DEFAULT_VALUE &&
			isWhitelabel({ host }) &&
			!isExemptedCity
		) {
			const mbStampExperimentVariant = getABTestingVariant(
				EXPERIMENT_NAMES.MB_FULLFILLED_BY_HEADOUT,
				cookie,
			);

			const isTreatmentUser =
				mbStampExperimentVariant === VARIANTS.SHOW_FULFILLED_BY_HEADOUT;
			const isTreatmentFlowHSID = hsid === 'ho-mb-stamp-treatment';

			if (isTreatmentUser || isTreatmentFlowHSID) {
				setIsHeadoutStampTreatment(true);
				return;
			}
		}
	}, [hsid, currentCityCode]);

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
				isHeadoutStampTreatment={isHeadoutStampTreatment}
			/>
			{isMobile ? <WhyHeadoutStripMobile /> : null}
		</ConfirmationPageWrapper>
	);
};

export default ConfirmationPage;
