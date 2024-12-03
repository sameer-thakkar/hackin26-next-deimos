'use client';

import React from 'react';
import type { TUser } from 'app/src/api/user';
import { useAtomValue } from 'jotai';

import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { dictionaryAtom } from 'State/atoms/dictionary';

import AppleLoginButton from './appleLoginButton';
import EmailLoginButton from './emailLoginButton';
import GoogleLoginButton from './googleLoginButton';

const loginButtonContainer = css({
	width: '100%',
	display: 'flex',
	flexDirection: 'column',

	'& .or-guest': {
		padding: '1.25rem 0 0 0.625rem',
	},

	'& button': {
		marginBottom: '1rem',

		'&:last-child': {
			marginBottom: '0',
		},
	},
});

type Props = {
	user?: any;
	showGoogleLogin?: boolean;
	showAppleLogin?: boolean;
	hideEmailButton?: boolean;
	className?: string;
	addDivider?: boolean;
	addDividerBeforeEmailLoginBtn?: boolean;
	onSuccess: (user: TUser) => void;
	onFailure: () => void;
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
}: Props) => {
	const dictionary = useAtomValue(dictionaryAtom);

	return (
		<Conditional if={!user}>
			<div
				className={cx(loginButtonContainer, 'login-wrapper', className)}
			>
				<GoogleLoginButton {...otherProps} />
				<AppleLoginButton {...otherProps} />
				<Conditional if={addDividerBeforeEmailLoginBtn}>
					<LP className='login-modal-divider'>{dictionary.OR}</LP>
				</Conditional>
				<Conditional if={!hideEmailButton}>
					<EmailLoginButton />
				</Conditional>
			</div>
			<Conditional
				if={
					addDivider &&
					(!hideEmailButton || showGoogleLogin || showAppleLogin)
				}
			>
				<LP className='login-modal-divider'>{dictionary.OR}</LP>
			</Conditional>
		</Conditional>
	);
};

export default LoginWrapper;
