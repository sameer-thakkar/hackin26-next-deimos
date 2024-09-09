import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import AppleLoginButton from 'Containers/common/appleLoginButton';
import EmailLoginButton from 'Containers/common/emailLoginButton';
import GoogleLoginButton from 'Containers/common/googleLoginButton';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const LoginButtonContainer = styled.div`
	width: 100%;
	display: flex;
	flex-direction: column;

	.or-guest {
		padding: 1.25rem 0 0 0.625rem;
	}

	.login-button {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0.9375rem 0.625rem;
		cursor: pointer;
		border-radius: 2px;
		margin-bottom: 1rem;

		&:last-child {
			margin-bottom: 0;
		}

		svg {
			width: 1.25rem;
			height: 1.25rem;
			margin-right: 0;
		}

		span {
			margin-left: 0.125rem;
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
	showGoogleLogin?: boolean;
	showAppleLogin?: boolean;
	hideEmailButton?: boolean;
	className?: string;
	addDivider?: boolean;
	addDividerBeforeEmailLoginBtn?: boolean;
};

const LoginWrapper = ({
	user,
	className,
	hideEmailButton,
	showGoogleLogin,
	showAppleLogin,
	addDivider,
	addDividerBeforeEmailLoginBtn = false,
	...otherProps
}: Props) => (
	<Conditional if={!user}>
		<LoginButtonContainer className={`login-wrapper ${className || ''}`}>
			<GoogleLoginButton {...otherProps} />
			<AppleLoginButton {...otherProps} />
			<Conditional if={addDividerBeforeEmailLoginBtn}>
				<LP className='login-modal-divider'>{strings.OR}</LP>
			</Conditional>
			<Conditional if={!hideEmailButton}>
				<EmailLoginButton />
			</Conditional>
		</LoginButtonContainer>
		<Conditional
			if={
				addDivider &&
				(!hideEmailButton || showGoogleLogin || showAppleLogin)
			}
		>
			<LP className='login-modal-divider'>{strings.OR}</LP>
		</Conditional>
	</Conditional>
);

export default LoginWrapper;
