/* eslint-disable no-console */
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Head from 'next/head';
import { useRouter } from 'next/router';
import cookies from 'nookies';
import styled from 'styled-components';

import { ConfirmationScreen } from '@headout/aqua';

import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentCityCode } from 'Utils/stateUtils';

import { changePage } from 'Actions/page';
import { setSendbirdUserContext } from 'Actions/sendbird';
import { ISendbirdUser } from 'Reducers/sendbird';

import {
	CONFIRMATION_PAGE_EXPERIMENT_CITY_CODES,
	COOKIE,
	PAGE_TYPE,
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

const isMobile = !PlatformUtils.isDesktop();
const ConfirmationPage = () => {
	const router = useRouter();
	const { piid, showPaymentDetails, trackConversion } = router.query;
	const dispatch = useDispatch();
	const { currentCityCode } = useSelector(state => ({
		currentCityCode: getCurrentCityCode(state),
	}));
	const [multiCityVariant, setMultiCityVariant] = useState('');
	const setSendbirdWebUserContext = (sendbirdUser: ISendbirdUser) => {
		const { name, email } = sendbirdUser || {};
		if (name && email) {
			dispatch(setSendbirdUserContext(sendbirdUser));
		}
	};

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
				setSendbirdWebUserContext={setSendbirdWebUserContext}
				trackConversion={trackConversionBooleanValue}
			/>
			{isMobile ? <WhyHeadoutStripMobile /> : null}
		</ConfirmationPageWrapper>
	);
};

/**
 * Setting the page type to be order confirmation
 */
ConfirmationPage.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.ORDER_CONFIRMATION));

	return {};
};

export default ConfirmationPage;
