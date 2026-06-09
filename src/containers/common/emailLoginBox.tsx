import type { ComponentProps, ComponentType } from 'react';
import React, { Component, useMemo } from 'react';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import InputFieldValidated from 'Components/common/inputFieldValidated';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { notify } from 'Components/common/notify';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getHost } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { checkEmail } from 'Utils/validationUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { requestEmailLoginLink } from 'Thunks/user';

import { LOGIN_OPTION, QUERY_PARAM } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const EmailLoginBoxWrapper = styled.div`
	h3 {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	}

	.input-field-validated-wrapper {
		margin-top: 0.5rem;

		input {
			outline: 0;
			width: 100%;
			padding: 1rem 0.875rem;
			height: 3rem;
			border: 1px solid ${colors.GREY_DS.G6};
			border-radius: 0.75rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

			&::placeholder {
				color: ${colors.GREY_DS.G4a};
			}
		}
	}

	.error-feedback {
		color: ${colors.WARNING_RED_1};
	}

	p.notranslate {
		color: ${colors.GREY_DS.G3};
		margin-top: 0.5rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	button {
		margin-top: 1rem;
	}
`;

type EmailLoginBoxSectionProps = {
	onSend?: (email: string) => void;
	sendLoginEmail?: (...args: any[]) => any;
	host?: string;
	router?: any;
	autoFocus?: boolean;
	intl: TIntlAdapter;
};

type EmailLoginBoxSectionState = any;

class EmailLoginBoxSection extends Component<
	EmailLoginBoxSectionProps,
	EmailLoginBoxSectionState
> {
	state = {
		isSending: false,
		email: '',
	};

	onClickingSend = () => {
		const { isSending, email } = this.state;
		if (isSending) return;
		const { sendLoginEmail, router, host } = this.props;
		const { query, pathname, asPath } = router;
		const { lang = 'en' } = query;
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const shouldCreditCashback = location.href?.includes('/cashback/');
		let queryString = location.search;
		if (shouldCreditCashback) {
			const cashbackFlag = `${QUERY_PARAM.CREDIT_CASHBACK}=true`;
			queryString = location.search
				? `${location.search}&${cashbackFlag}`
				: `?${cashbackFlag}`;
		}
		const redirectUrl = encodeURIComponent(
			`${location.href}${queryString}`,
		);
		if (checkEmail(email)) {
			this.setState({ isSending: true });
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			sendLoginEmail({
				email,
				redirectUrl,
				language: lang,
				host,
				onSuccess: this.onSuccess,
				onFailure: () => this.setState({ isSending: false }),
			});
		} else {
			notify.show({
				text: this.props.intl.t('EMAIL_LOGIN.INPUT_ERROR'),
				type: 'error',
				timeout: 3000,
			});
		}
	};

	onSuccess = () => {
		const { onSend } = this.props;
		const { email } = this.state;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onSend(email);
		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_OPTION.EMAIL,
		});
	};

	setEmail = (email: any) => {
		this.setState({ email });
	};

	render() {
		const { isSending, email } = this.state;
		const { autoFocus, intl } = this.props;
		return (
			<EmailLoginBoxWrapper className='email-login-box-wrapper'>
				<LH3>{intl.t('CNF_CONTINUE.TITLE.EMAIL')}</LH3>
				<LP>{intl.t('EMAIL_LOGIN.FIELD_DESC')}</LP>
				<InputFieldValidated
					className='email-login-input-field'
					placeholder={intl.t('EMAIL_LOGIN.PLACEHOLDER')}
					autoComplete='on'
					// @ts-expect-error TS(2769): No overload matches this call.
					name='email-login'
					value={email}
					onChange={value => this.setEmail(value)}
					autoFocus={autoFocus ?? true}
					errorText={intl.t('EMAIL_LOGIN.INVALID')}
					forceValidate={false}
					validationFunc={checkEmail}
					type='email'
					autoCapitalize='none'
					inputMode='email'
					clarityMask
					handleKeyDown={this.onClickingSend}
				/>
				<Button
					as={'button'}
					state={isSending ? 'disabled' : 'default'}
					aria-label={intl.t('EMAIL_LOGIN.SEND_LINK')}
					primaryText={intl.t('EMAIL_LOGIN.SEND_LINK')}
					onClick={this.onClickingSend}
					data-qa-marker='email-login-send-button'
					data-qa-id='email-login-send-button'
				/>
			</EmailLoginBoxWrapper>
		);
	}
}

const mapStateToProps = (state: any) => ({
	host: getHost(state),
});

const mapDispatchToProps = {
	sendLoginEmail: requestEmailLoginLink,
};

const ConnectedEmailLoginBox = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return (
		<EmailLoginBoxSection
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

function EmailLoginBoxWithIntl(
	props: Omit<ComponentProps<typeof ConnectedEmailLoginBox>, 'intl'>,
) {
	const intl = useIntlAdapter();
	return <ConnectedEmailLoginBox {...props} intl={intl} />;
}

const EmailLoginBox = withRouter(EmailLoginBoxWithIntl) as ComponentType<{
	onSend?: (email: string) => void;
	autoFocus?: boolean;
}>;

export default EmailLoginBox;
