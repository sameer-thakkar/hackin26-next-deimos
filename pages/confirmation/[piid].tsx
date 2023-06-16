import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import cookies from 'nookies';
import styled from 'styled-components';

import { ConfirmationScreen } from '@headout/aqua';

import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import PlatformUtils from 'Utils/platformUtils';

import { COOKIE, HSID_DEFAULT_VALUE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

const ConfirmationPageWrapper = styled.div`
	.desktop-gift-banner {
		border-radius: 8px;
	}
`;

const ConfirmationPage = () => {
	const router = useRouter();
	const { piid, showPaymentDetails } = router.query;
	const isMobile = !PlatformUtils.isDesktop();
	const [experimentVariantName, setExperimentVariantName] =
		useState<string>('');

	useEffect(() => {
		const cookie = cookies.get();
		const hsid = cookie[COOKIE.SANDBOX_ID];
		if (hsid && hsid !== HSID_DEFAULT_VALUE) {
			const variant = getABTestingVariant(
				EXPERIMENT_NAMES.CONFIRMATION_PAGE_BILINK_EXPERIMENT,
				cookie,
			);
			setExperimentVariantName(variant);
		}
	}, []);

	useEffect(() => {
		router.beforePopState(() => {
			router.replace('/');

			return false;
		});
	}, []);

	return (
		<ConfirmationPageWrapper>
			<ConfirmationScreen
				// @ts-ignore
				piid={piid}
				showPaymentSuccessfulScreen={Boolean(showPaymentDetails)}
				isMBCouponExperiment={
					experimentVariantName ===
						VARIANTS.HIDE_CONFIRMATION_PAGE_DISCOUNT ||
					cookies.get()[COOKIE.SANDBOX_ID] ===
						'confirmation_treatment'
				}
			/>
			{isMobile ? <WhyHeadoutStripMobile /> : null}
		</ConfirmationPageWrapper>
	);
};

export default ConfirmationPage;
