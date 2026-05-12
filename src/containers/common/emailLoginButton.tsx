import React from 'react';
import { connect } from 'react-redux';

import { Button } from '@headout/eevee';

import { EmailIconSvg } from 'Assets/svg/signIn';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { openLoginModal } from 'Actions/user';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

type Props = {
	openModal?: (...args: any[]) => any;
};

const EmailLoginButtonElements = ({ openModal }: Props) => {
	const intl = useIntlAdapter();

	const onClick = () => {
		openModal?.();
		trackEvent({
			eventName: ANALYTICS_EVENTS.SIGN_IN_STEP_1,
		});
	};
	return (
		<Button
			as={'button'}
			btnType='white'
			primaryText={intl.t('CNF_CONTINUE.TITLE.EMAIL')}
			icon={<EmailIconSvg />}
			onClick={onClick}
			aria-label={intl.t('CNF_CONTINUE.TITLE.EMAIL')}
			data-qa-marker='email-login-button'
			data-qa-id='email-login-button'
		/>
	);
};

const mapDispatchToProps = {
	openModal: openLoginModal,
};

const EmailLoginButton = connect(
	null,
	mapDispatchToProps,
)(EmailLoginButtonElements);

export default EmailLoginButton;
