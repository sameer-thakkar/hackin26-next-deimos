import React from 'react';
import styled from 'styled-components';

import AppleLoginButton from 'Containers/common/appleLoginButton';
import EmailLoginButton from 'Containers/common/emailLoginButton';
// import FacebookLoginButton from 'Containers/common/facebookLoginButton';
import GoogleLoginButton from 'Containers/common/googleLoginButton';

import Conditional from 'Components/common/conditional';

import colors from 'Static/typography/colors';

const LoginButtonContainer = styled.div`
	width: 100%;
	display: flex;
	flex-direction: column;

	.or-guest {
		padding: 2rem 0 0 1rem;
	}

	.login-button {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem 1rem;
		cursor: pointer;
		border-radius: 2px;
		margin-bottom: 1.6rem;

		&:last-child {
			margin-bottom: 0;
		}

		svg {
			width: 2rem;
			height: 2rem;
			margin-right: 0;
		}

		span {
			margin-left: 0.2rem;
			font-weight: 300;
		}

		&.email-login-button {
			background: ${colors.WHITE};
			border: 1.5px solid ${colors.GREY.EB};
		}
	}
`;

type Props = {
    user?: any;
    hideEmailButton?: boolean;
};

// @ts-expect-error TS(2339): Property 'className' does not exist on type 'Props... Remove this comment to see the full error message
const LoginWrapper = ({ user, className, hideEmailButton, ...otherProps }: Props) => (

	<Conditional if={!user}>
		<LoginButtonContainer className={`login-wrapper ${className || ''}`}>
			{/* <FacebookLoginButton {...otherProps} /> */}
			<GoogleLoginButton {...otherProps} />
			<AppleLoginButton {...otherProps} />

			<Conditional if={!hideEmailButton}>
				<EmailLoginButton />
			</Conditional>
		</LoginButtonContainer>
	</Conditional>
);

export default LoginWrapper;
