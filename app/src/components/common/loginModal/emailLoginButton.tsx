'use client';

import React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';

import { Button } from '@headout/eevee';

import { EmailIconSvg } from 'Assets/svg/signIn';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { modalAtom } from 'State/atoms/modal';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

const EmailLoginButton = () => {
	const dictionary = useAtomValue(dictionaryAtom);
	const modal = useAtomValue(modalAtom);
	const setModalAtom = useSetAtom(modalAtom);

	const onClick = () => {
		setModalAtom({
			...modal,
			loginModalOpen: true,
		});
		trackEvent({
			eventName: ANALYTICS_EVENTS.SIGN_IN_STEP_1,
		});
	};
	return (
		<Button
			as={'button'}
			btnType='white'
			primaryText={dictionary.CNF_CONTINUE.TITLE.EMAIL}
			icon={<EmailIconSvg />}
			onClick={onClick}
			aria-label={dictionary.CNF_CONTINUE.TITLE.EMAIL}
			data-qa-marker='email-login-button'
			data-qa-id='email-login-button'
		/>
	);
};

export default EmailLoginButton;
