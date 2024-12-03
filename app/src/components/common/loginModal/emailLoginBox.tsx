'use client';

import React, { useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import type { TLanguage } from 'app/src/api/language';
import { requestEmailLoginLink } from 'app/src/api/user';
import { useAtomValue } from 'jotai';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import InputFieldValidated from 'Components/common/inputFieldValidated';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { notify } from 'Components/common/notify';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { languageAtom } from 'State/atoms/language';
import { trackEvent } from 'Utils/analytics';
import { checkEmail } from 'Utils/validationUtils';

import { LOGIN_OPTION, QUERY_PARAM } from 'Constants/constants';

const emailLoginBoxWrapper = css({
	'& h3': {
		color: 'semantic.text.grey.2',
		textStyle: 'Semantics/Subheading/Large',
	},

	'& .input-field-validated-wrapper': {
		marginTop: '0.5rem',

		'& input': {
			outline: 0,
			width: '100%',
			padding: '1rem 0.875rem',
			height: '3rem',
			border: '1px solid',
			borderColor: 'semantic.dividers.dark',
			borderRadius: '0.75rem',
			textStyle: 'Semantics/UI Label/Medium',

			'&::placeholder': {
				color: 'core.grey.500',
			},
		},
	},

	'& .error-feedback': {
		color: 'semantic.text.destructive',
	},

	'& p.notranslate': {
		color: 'semantic.text.grey.3',
		marginTop: '0.5rem',
		textStyle: 'Semantics/UI Label/Small',
	},

	'& button': {
		marginTop: '1rem',
	},
});

type TProps = {
	onSend?: (...args: any[]) => any;
	host?: string;
};

const EmailLoginBox = ({ onSend, host }: TProps) => {
	const pathName = usePathname() as string;
	const queryString = useSearchParams()?.toString();

	const dictionary = useAtomValue(dictionaryAtom);
	const { code: lang } = useAtomValue(languageAtom) as TLanguage;

	const [isSending, setIsSending] = useState(false);
	const [email, setEmail] = useState('');

	const onClickingSend = async () => {
		if (isSending) return;
		const shouldCreditCashback = pathName.includes('cashback');
		let urlQueryString;
		if (shouldCreditCashback) {
			const cashbackFlag = `${QUERY_PARAM.CREDIT_CASHBACK}=true`;
			urlQueryString = queryString
				? `${queryString}&${cashbackFlag}`
				: `?${cashbackFlag}`;
		}
		const redirectUrl = encodeURIComponent(
			`${pathName}${urlQueryString ?? ''}`,
		);
		if (checkEmail(email)) {
			setIsSending(true);
			await requestEmailLoginLink({
				email,
				redirectUrl,
				language: lang,
				host: host || window.location.host,
				onSuccess: handleSuccess,
				onFailure: handleFailure,
			});
		} else {
			notify.show(dictionary.EMAIL_LOGIN.INPUT_ERROR, 'error', 3000);
		}
	};

	const handleSuccess = () => {
		onSend?.(email);
		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_OPTION.EMAIL,
		});
		notify.show(dictionary.EMAIL_LOGIN.EMAIL_SENT, 'success', 3000);
	};

	const handleFailure = () => {
		setIsSending(false);
	};

	return (
		<div
			className={emailLoginBoxWrapper}
			data-qa-marker={'email-login-box-wrapper'}
		>
			<LH3>{dictionary.CNF_CONTINUE.TITLE.EMAIL}</LH3>
			<LP>{dictionary.EMAIL_LOGIN.FIELD_DESC}</LP>
			<InputFieldValidated
				className='email-login-input-field'
				placeholder={dictionary.EMAIL_LOGIN.PLACEHOLDER}
				autoComplete='on'
				// @ts-expect-error TS(2769): No overload matches this call.
				name='email-login'
				value={email}
				onChange={value => setEmail(value)}
				autoFocus={true}
				errorText={dictionary.EMAIL_LOGIN.INVALID}
				forceValidate={false}
				validationFunc={checkEmail}
				type='email'
				clarityMask
				handleKeyDown={onClickingSend}
			/>
			<Button
				as={'button'}
				state={isSending ? 'disabled' : 'default'}
				aria-label={dictionary.EMAIL_LOGIN.SEND_LINK}
				primaryText={dictionary.EMAIL_LOGIN.SEND_LINK}
				onClick={onClickingSend}
				data-qa-marker='email-login-send-button'
				data-qa-id='email-login-send-button'
			/>
		</div>
	);
};

export default EmailLoginBox;
