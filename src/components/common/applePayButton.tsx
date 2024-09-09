import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { APPLE_PAY } from 'Constants/constants';

const Button = styled.button`
	width: 100%;
	height: 2.625rem;
`;

// @ts-expect-error TS(7031): Binding element 'onClick' implicitly has an 'any' ... Remove this comment to see the full error message
const ApplePayButton = ({ lang = 'en', onClick }) => (
	<Button
		lang={lang}
		onClick={onClick}
		style={{
			// @ts-expect-error TS(2769): No overload matches this call.
			'-webkit-appearance': '-apple-pay-button',
			'-apple-pay-button-type': APPLE_PAY.BUTTON_TYPE,
		}}
	/>
);

export default ApplePayButton;
