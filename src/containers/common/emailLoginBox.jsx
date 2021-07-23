import React from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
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
import { LOGIN_TYPE, QUERY_PARAM } from 'Constants/constants';
import { trackEvent } from 'Utils/analytics';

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
			type: LOGIN_TYPE.EMAIL,
		});
		notify.show(strings.EMAIL_LOGIN.EMAIL_SENT, 'success', 3000);
	};

	setEmail = email => {
		this.setState({ email });
	};

	render() {
		const { isSending, email } = this.state;
		return (
			<div className='email-login-box-wrapper'>
				<LH3>{strings.CNF_CONTINUE.TITLE.EMAIL}</LH3>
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
				/>
				<LP>{strings.EMAIL_LOGIN.FIELD_DESC}</LP>
				<button
					className={`send-email-button ${
						isSending ? 'disabled' : ''
					}`}
					onClick={this.onClickingSend}
				>
					<LSpan>{strings.EMAIL_LOGIN.SEND_LINK}</LSpan>
				</button>
			</div>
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
