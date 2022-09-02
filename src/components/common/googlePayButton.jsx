import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';

import { getGooglePayClient } from 'Utils/paymentUtils';
import { PAYMENT_METHOD } from 'Constants/constants';
import { disablePaymentMethod } from 'Actions/paymentGateway';

const GooglePayButtonWrapper = styled.div`
	width: 100%;
	height: 4.8rem;
`;

const GPayButton = ({ onClick, lang, disableGpay }) => {
	let button;
	try {
		const googlePayClient = getGooglePayClient();
		button = googlePayClient?.createButton({
			buttonColor: 'black',
			buttonType: 'buy',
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
const GooglePayButton = connect(null, mapDispatchToProps)(GPayButton);

export default GooglePayButton;
