import React from 'react';
import styled from 'styled-components';

import { APPLE_PAY } from 'Constants/constants';

const Button = styled.button`
	width: 100%;
	height: 4.2rem;
`;

const ApplePayButton = ({ lang = 'en', onClick }) => (
	<Button
		lang={lang}
		onClick={onClick}
		style={{
			'-webkit-appearance': '-apple-pay-button',
			'-apple-pay-button-type': APPLE_PAY.BUTTON_TYPE,
		}}
	/>
);

export default ApplePayButton;
