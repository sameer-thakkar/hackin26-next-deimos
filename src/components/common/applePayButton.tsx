import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { APPLE_PAY } from 'Constants/constants';

const Button = styled.button`
	width: 100%;
	height: 2.625rem;
	-webkit-appearance: -apple-pay-button;
	-apple-pay-button-type: ${APPLE_PAY.BUTTON_TYPE};
`;

type TApplePayButton = {
	lang?: string;
	onClick: () => void;
};

const ApplePayButton = ({ lang = 'en', onClick }: TApplePayButton) => (
	<Button lang={lang} onClick={onClick} />
);

export default ApplePayButton;
