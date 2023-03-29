import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getGooglePayClient } from 'Utils/paymentUtils';
import { getSandboxID } from 'Utils/stateUtils';

import { disablePaymentMethod } from 'Actions/paymentGateway';

import { PAYMENT_METHOD } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

const GooglePayButtonWrapper = styled.div`
	width: 100%;
	height: 4.8rem;
`;

const GPayButton = ({
	onClick,
	lang,
	disableGpay,
	hsid,
	trackGpayExperiment = true,
}) => {
	const gpayButtonType =
		getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.GOOGLE_PAY_CTA_TYPE,
			hsid,
			!trackGpayExperiment,
		) === VARIANTS.GOOGLE_PAY_CTA_TYPE_BUY
			? 'buy'
			: 'pay';
	let button;
	try {
		const googlePayClient = getGooglePayClient();
		button = googlePayClient?.createButton({
			buttonColor: 'black',
			buttonType: gpayButtonType,
			buttonLocale: lang ?? 'en',
			buttonSizeMode: 'fill',
			onClick,
		});
	} catch (e) {
		disableGpay();
		return <div></div>;
	}

	return (
		<GooglePayButtonWrapper
			ref={nodeElement => {
				if (nodeElement && !nodeElement.children.length) {
					nodeElement.replaceChildren(button);
				}
			}}
		></GooglePayButtonWrapper>
	);
};

const mapDispatchToProps = dispatch => ({
	disableGpay() {
		dispatch(disablePaymentMethod(PAYMENT_METHOD.GOOGLE_PAY));
	},
});
const mapStateToProps = state => ({
	hsid: getSandboxID(state),
});
const GooglePayButton = connect(
	mapStateToProps,
	mapDispatchToProps,
)(GPayButton);

export default GooglePayButton;
