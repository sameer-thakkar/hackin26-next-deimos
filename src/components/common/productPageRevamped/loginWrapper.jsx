import React from 'react';
import PropTypes from 'prop-types';
import FacebookLoginButton from 'Containers/common/facebookLoginButton';
import GoogleLoginButton from 'Containers/common/googleLoginButton';
import EmailLoginButton from 'Containers/common/emailLoginButton';
import Conditional from '../conditional';
import styled from 'styled-components';
import colors from 'Static/typography/colors';

const LoginContainer = styled.div`
	width: 100%;
	margin-top: 1.2rem;
	display: grid;
	grid-row-gap: 1.2rem;

	.login-button,
	.fb-login-button,
	.google-login-button .email-login-button {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1em 0.5em;
		cursor: pointer;
		border-radius: 2px;
		transition: all 0.2s ease-in-out 0s;

		svg {
			width: 1.5em;
			height: 1.5em;
			margin-right: 0;
			fill: #fff;
		}

		span {
			margin-left: 0.75em;
		}
	}

	.login-btn {
		margin-bottom: 1.6rem;

		&.email-login-btn {
			margin-bottom: 0;
		}
	}

	.email-login-button {
		border: 1px solid ${colors.GREY.EB};
		margin-bottom: 0;
	}
`;

const LoginWrapper = ({ user, hideEmailButton, ...otherProps }) => (
	<Conditional if={!user}>
		<LoginContainer>
			<FacebookLoginButton {...otherProps} />
			<GoogleLoginButton {...otherProps} />
			<Conditional if={!hideEmailButton}>
				<EmailLoginButton />
			</Conditional>
		</LoginContainer>
	</Conditional>
);

LoginWrapper.propTypes = {
	user: PropTypes.object,
	hideEmailButton: PropTypes.bool,
};

export default LoginWrapper;
