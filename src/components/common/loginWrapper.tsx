import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import AppleLoginButton from 'Containers/common/appleLoginButton';
import EmailLoginButton from 'Containers/common/emailLoginButton';
import GoogleLoginButton from 'Containers/common/googleLoginButton';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

const LoginButtonContainer = styled.div`
	width: 100%;
	display: flex;
	flex-direction: column;

	.or-guest {
		padding: 1.25rem 0 0 0.625rem;
	}

	button {
		margin-bottom: 1rem;

		&:last-child {
			margin-bottom: 0;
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
	googleProps?: {
		onSuccess?: (...args: any[]) => any;
		flowType?: string;
	};
	appleProps?: {
		onSuccess?: (...args: any[]) => any;
		flowType?: string;
	};
	emailProps?: {
		onClickCallback?: (...args: any[]) => any;
	};
};

const LoginWrapper = ({
	user,
	className,
	hideEmailButton,
	showGoogleLogin,
	showAppleLogin,
	addDivider,
	addDividerBeforeEmailLoginBtn = false,
	googleProps = {},
	appleProps = {},
	emailProps = {},
	...commonProps
}: Props) => {
	const intl = useIntlAdapter();

	return (
		<Conditional if={!user}>
			<LoginButtonContainer
				className={`login-wrapper ${className || ''}`}
			>
				<GoogleLoginButton {...commonProps} {...googleProps} />
				<AppleLoginButton {...commonProps} {...appleProps} />
				<Conditional if={addDividerBeforeEmailLoginBtn}>
					<LP className='login-modal-divider'>{intl.t('OR')}</LP>
				</Conditional>
				<Conditional if={!hideEmailButton}>
					<EmailLoginButton {...emailProps} />
				</Conditional>
			</LoginButtonContainer>
			<Conditional
				if={
					addDivider &&
					(!hideEmailButton || showGoogleLogin || showAppleLogin)
				}
			>
				<LP className='login-modal-divider'>{intl.t('OR')}</LP>
			</Conditional>
		</Conditional>
	);
};

export default LoginWrapper;
