/* Node Dependencies */
import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';

import { getOrderCompletionParams } from 'Utils/analytics';

import { withRouter, useRouter } from 'next/router';
import withCookies from 'HOC/withCookies';

import { ConfirmationScreen } from '@headout/aqua';
import styled from 'styled-components';

import { mapStateToProps, mapDispatchToProps } from 'Utils/confirmationScreen';

/* Components/Containers */
import ConfirmationPageDesktop from 'Containers/desktop/confirmationScreen';
import ConfirmationPageMobile from 'Containers/mobile/confirmationScreen';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { COOKIE, HSID_DEFAULT_VALUE } from 'Constants/constants';

import cookies from 'nookies';
import PageLoader from 'Components/common/pageLoader';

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

const AquaConfirmationPage = ({ orderCompletionParams }) => {
	const router = useRouter();
	const { piid, showPaymentDetails } = router.query;

	useEffect(() => {
		router.beforePopState(({ url, as, options }) => {
			router.replace('/');

			return false;
		});
	}, []);

	return (
		<ConfirmationPageWrapper>
			<ConfirmationScreen
				piid={piid}
				showPaymentSuccessfulScreen={Boolean(showPaymentDetails)}
				analyticsParams={orderCompletionParams}
			/>
		</ConfirmationPageWrapper>
	);
};

const ConfirmationPage = props => {
	const { booking, product, pricing } = props;
	const [nameExperimentVariant, setNameExperimentVariant] = useState();
	let orderCompletionParams = {};

	if (booking && product && pricing) {
		orderCompletionParams = getOrderCompletionParams({
			booking: booking ?? {},
			pricing: pricing ?? {},
			product: product ?? {},
		});
	}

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
		nameExperimentVariant === VARIANTS.SHOW_NEW_BOOKINGS_CONFIRMATION_PAGE
	) {
		return (
			<AquaConfirmationPage
				orderCompletionParams={orderCompletionParams}
			/>
		);
	}

	return <DeimosConfirmationPage />;
};

export default withCookies(
	withRouter(connect(mapStateToProps, mapDispatchToProps)(ConfirmationPage)),
);
