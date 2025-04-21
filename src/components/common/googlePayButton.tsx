import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { getGooglePayClient } from 'Utils/paymentUtils';
import { getSandboxID } from 'Utils/stateUtils';

import { disablePaymentMethod } from 'Actions/paymentGateway';

import type { TPaymentMethod } from 'Constants/constants';
import { PAYMENT_METHOD } from 'Constants/constants';

export const GooglePayButtonWrapper = styled.div<{ $disabled?: boolean }>`
	width: 100%;
	height: 3rem;
	cursor: ${props => (props.$disabled ? 'not-allowed' : 'pointer')};
`;

type TGPayButton = {
	onClick: () => void;
	lang?: string;
	disablePaymentMethod: (paymentMethod: TPaymentMethod) => void;
	disabled?: boolean;
};

const GPayButton = ({
	onClick,
	lang,
	disablePaymentMethod,
	disabled = false,
}: TGPayButton) => {
	const buttonRef = useRef<HTMLDivElement>(null);

	const handleClick = () => {
		if (disabled) return;
		onClick();
	};

	useEffect(() => {
		try {
			const googlePayClient = getGooglePayClient();
			const button = googlePayClient?.createButton({
				buttonColor: 'black',
				buttonType: 'pay',
				buttonLocale: lang ?? 'en',
				buttonSizeMode: 'fill',
				buttonRadius: 12,
				onClick: handleClick,
			});
			if (
				!button ||
				!buttonRef ||
				!buttonRef.current ||
				typeof buttonRef.current?.replaceChildren !== 'function' ||
				buttonRef.current.children.length
			)
				return;
			buttonRef.current.replaceChildren?.(button);
		} catch (e) {
			disablePaymentMethod(PAYMENT_METHOD.GOOGLE_PAY);
		}
	}, []);

	return <GooglePayButtonWrapper ref={buttonRef} $disabled={disabled} />;
};

const mapDispatchToProps = {
	disablePaymentMethod,
};

const mapStateToProps = (state: any) => ({
	hsid: getSandboxID(state),
});

const GooglePayButton = connect(
	mapStateToProps,
	mapDispatchToProps,
)(GPayButton);

export default GooglePayButton;
