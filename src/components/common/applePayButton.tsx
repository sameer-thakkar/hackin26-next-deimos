import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { APPLE_PAY } from 'Constants/constants';

const Button = styled.button<{ $disabled?: boolean }>`
	width: 100%;
	height: 2.625rem;
	-webkit-appearance: -apple-pay-button;
	-apple-pay-button-type: ${APPLE_PAY.BUTTON_TYPE};
	cursor: ${props => (props.$disabled ? 'not-allowed' : 'pointer')};
`;

type TApplePayButton = {
	lang?: string;
	onClick: () => void;
	disabled?: boolean;
};

const ApplePayButton = ({
	lang = 'en',
	onClick,
	disabled = false,
}: TApplePayButton) => (
	<Button
		lang={lang}
		onClick={disabled ? undefined : onClick}
		$disabled={disabled}
	/>
);

export default ApplePayButton;
