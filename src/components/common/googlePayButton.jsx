import React from 'react';
import styled from 'styled-components';
import { getGooglePayClient } from 'Utils/paymentUtils';

const GooglePayButtonWrapper = styled.div`
	width: 100%;
	height: 4rem;
`;

const GooglePayButton = ({ onClick, lang }) => {
	const googlePayClient = getGooglePayClient();
	const button = googlePayClient?.createButton({
		buttonColor: 'black',
		buttonType: 'book',
		buttonLocale: lang ?? 'en',
		buttonSizeMode: 'fill',
		onClick,
	});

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

export default GooglePayButton;
