import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import InputFieldValidated from 'Components/common/inputFieldValidated';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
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
			border-radius: 0.25rem;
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

	.send-email-button {
		width: 100%;
		text-align: center;
		background: ${colors.PURPS};
		margin-top: 1rem;
		padding: 0.6875rem 0 0.8125rem;
		border-radius: 0.5rem;

		span {
			color: ${colors.WHITE};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
		}

		&.disabled {
			cursor: default;
			background: ${colors.GREY.F0};
			pointer-events: none;

			span {
				color: ${colors.GREY_DS.G5};
			}
		}
	}
`;

type EmailLoginBoxSectionProps = {
	onSend?: (...args: any[]) => any;
	sendLoginEmail?: (...args: any[]) => any;
	host?: string;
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
		// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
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
			notify.show(strings.EMAIL_LOGIN.INPUT_ERROR, 'error', 3000);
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
		notify.show(strings.EMAIL_LOGIN.EMAIL_SENT, 'success', 3000);
	};

	setEmail = (email: any) => {
		this.setState({ email });
	};

	render() {
		const { isSending, email } = this.state;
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
					autoFocus={true}
					errorText={strings.EMAIL_LOGIN.INVALID}
					forceValidate={false}
					validationFunc={checkEmail}
					type='email'
					clarityMask
					handleKeyDown={this.onClickingSend}
				/>
				<button
					className={`send-email-button ${
						isSending ? 'disabled' : ''
					}`}
					onClick={this.onClickingSend}
					aria-label={strings.EMAIL_LOGIN.SEND_LINK}
				>
					<LSpan>{strings.EMAIL_LOGIN.SEND_LINK}</LSpan>
				</button>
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

const EmailLoginBox = withRouter(
	// @ts-expect-error TS(2345): Argument of type 'typeof EmailLoginBoxSection' is ... Remove this comment to see the full error message
	connect(mapStateToProps, mapDispatchToProps)(EmailLoginBoxSection),
);

export default EmailLoginBox;
