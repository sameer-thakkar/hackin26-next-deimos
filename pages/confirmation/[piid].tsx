
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import cookies from 'nookies';
import styled from 'styled-components';

import { ConfirmationScreen } from '@headout/aqua';

import ConfirmationPageDesktop from 'Containers/desktop/confirmationScreen';
import ConfirmationPageMobile from 'Containers/mobile/confirmationScreen';

import PageLoader from 'Components/common/pageLoader';
import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import PlatformUtils from 'Utils/platformUtils';

import { COOKIE, HSID_DEFAULT_VALUE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

const DeimosConfirmationPage = () =>
	PlatformUtils.isDesktop() ? (
		<ConfirmationPageDesktop />
	) : (
		<ConfirmationPageMobile />
	);

const ConfirmationPageWrapper = styled.div`
	.desktop-gift-banner {
		border-radius: 8px;
	}
`;

const AquaConfirmationPage = () => {
	const router = useRouter();
	const { piid, showPaymentDetails } = router.query;
	const isMobile = !PlatformUtils.isDesktop();

	useEffect(() => {
		router.beforePopState(() => {
			router.replace('/');

			return false;
		});
	}, []);

	return (
		<ConfirmationPageWrapper>
			<ConfirmationScreen
				// @ts-expect-error TS(2322): Type 'string | string[] | undefined' is not assign... Remove this comment to see the full error message
				piid={piid}
				showPaymentSuccessfulScreen={Boolean(showPaymentDetails)}
			/>
			{isMobile ? <WhyHeadoutStripMobile /> : null}
		</ConfirmationPageWrapper>
	);
};

const ConfirmationPage = () => {
	const [nameExperimentVariant, setNameExperimentVariant] = useState();

	useEffect(() => {
		const cookie = cookies.get();
		const hsid = cookie[COOKIE.SANDBOX_ID];
		if (hsid && hsid !== HSID_DEFAULT_VALUE) {
			const variant = getABTestingVariant(
				EXPERIMENT_NAMES.NEW_BOOKINGS_CONFIRMATION_PAGE,
				cookie,
			);
			setNameExperimentVariant(variant);
		}
	}, []);

	if (!nameExperimentVariant) {
		return <PageLoader />;
	}

	if (
		nameExperimentVariant ===
			VARIANTS.SHOW_NEW_BOOKINGS_CONFIRMATION_PAGE ||
		cookies.get()[COOKIE.SANDBOX_ID] === 'confirmation_treatment'
	) {
		return <AquaConfirmationPage />;
	}
	return <DeimosConfirmationPage />;
};

export default ConfirmationPage;
