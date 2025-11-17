import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import InputFieldValidated from 'Components/common/inputFieldValidated';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { notify } from 'Components/common/notify';

import { trackEvent } from 'Utils/analytics';
import { getHost } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { checkEmail } from 'Utils/validationUtils';

import { requestEmailLoginLink } from 'Thunks/user';

import { LOGIN_OPTION, QUERY_PARAM } from 'Constants/constants';
import { strings } from 'Constants/strings';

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
};

type EmailLoginBoxSectionState = any;

class EmailLoginBoxSection extends React.Component<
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
				text: strings.EMAIL_LOGIN.INPUT_ERROR,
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
		notify.show({
			text: strings.EMAIL_LOGIN.EMAIL_SENT,
			type: 'success',
			timeout: 3000,
		});
	};

	setEmail = (email: any) => {
		this.setState({ email });
	};

	render() {
		const { isSending, email } = this.state;
		const { autoFocus } = this.props;
		return (
			<EmailLoginBoxWrapper className='email-login-box-wrapper'>
				<LH3>{strings.CNF_CONTINUE.TITLE.EMAIL}</LH3>
				<LP>{strings.EMAIL_LOGIN.FIELD_DESC}</LP>
				<InputFieldValidated
					className='email-login-input-field'
					placeholder={strings.EMAIL_LOGIN.PLACEHOLDER}
					autoComplete='on'
					// @ts-expect-error TS(2769): No overload matches this call.
					name='email-login'
					value={email}
					onChange={value => this.setEmail(value)}
					autoFocus={autoFocus ?? true}
					errorText={strings.EMAIL_LOGIN.INVALID}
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
					aria-label={strings.EMAIL_LOGIN.SEND_LINK}
					primaryText={strings.EMAIL_LOGIN.SEND_LINK}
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

const ConnectedEmailLoginBox = connect(
	mapStateToProps,
	mapDispatchToProps,
)(EmailLoginBoxSection);

const EmailLoginBox = withRouter(
	ConnectedEmailLoginBox,
) as React.ComponentType<{
	onSend?: (email: string) => void;
	autoFocus?: boolean;
}>;

export default EmailLoginBox;
