import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { openLoginModal } from 'Actions/user';

import { EmailIconSvg } from 'Assets/svg/signIn';

const EmailLoginButtonElements = ({ openModal }) => (
	<div onClick={openModal} className='login-button email-login-button'>
		<EmailIconSvg className='email-svg' />
		<LSpan>{strings.CNF_CONTINUE.TITLE.EMAIL}</LSpan>
	</div>
);

EmailLoginButtonElements.propTypes = {
	openModal: PropTypes.func.isRequired,
};

const mapDispatchToProps = {
	openModal: openLoginModal,
};

const EmailLoginButton = connect(
	null,
	mapDispatchToProps,
)(EmailLoginButtonElements);

export default EmailLoginButton;
