import React from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { strings } from 'Constants/strings';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import InputFieldValidated from 'Components/common/inputFieldValidated';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { checkEmail } from 'Utils/validationUtils';
import { requestEmailLoginLink } from 'Thunks/user';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import { getHost } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { LOGIN_OPTION, QUERY_PARAM } from 'Constants/constants';
import { trackEvent } from 'Utils/analytics';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const EmailLoginBoxWrapper = styled.div`
	h3 {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	}

	.input-field-validated-wrapper {
		margin-top: 0.8rem;

		input {
			padding: 1.6rem 1.4rem;
			height: 4.8rem;
			border: 1px solid ${colors.GREY_DS.G6};
			border-radius: 0.4rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

			&::placeholder {
				color: ${colors.GREY_DS.G4a};
			}
		}
	}

	.error-feedback {
		color: ${colors.WARNING_RED};
	}

	p.notranslate {
		color: ${colors.GREY_DS.G3};
		margin-top: 0.8rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.send-email-button {
		width: 100%;
		text-align: center;
		background: ${colors.PURPS};
		margin-top: 1.6rem;
		padding: 1.1rem 0 1.3rem;
		border-radius: 0.8rem;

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

class EmailLoginBoxSection extends React.Component {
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
		onSend(email);
		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_OPTION.EMAIL,
		});
		notify.show(strings.EMAIL_LOGIN.EMAIL_SENT, 'success', 3000);
	};

	setEmail = email => {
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
					name='email-login'
					value={email}
					onChange={value => this.setEmail(value)}
					autoFocus={true}
					errorText={strings.EMAIL_LOGIN.INVALID}
					forceValidate={false}
					validationFunc={checkEmail}
					type='email'
					clarityMask
				/>
				<button
					className={`send-email-button ${
						isSending ? 'disabled' : ''
					}`}
					onClick={this.onClickingSend}
				>
					<LSpan>{strings.EMAIL_LOGIN.SEND_LINK}</LSpan>
				</button>
			</EmailLoginBoxWrapper>
		);
	}
}

EmailLoginBoxSection.propTypes = {
	onSend: PropTypes.func,
	sendLoginEmail: PropTypes.func,
	host: PropTypes.string,
};

const mapStateToProps = state => ({
	host: getHost(state),
});

const mapDispatchToProps = {
	sendLoginEmail: requestEmailLoginLink,
};

const EmailLoginBox = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(EmailLoginBoxSection),
);

export default EmailLoginBox;
