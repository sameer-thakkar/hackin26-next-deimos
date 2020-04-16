import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import SignInSvg from 'Static/svg/sign-in.svg';
import { openLoginModal } from 'Actions/user';

const EmailLoginButtonElements = ({ openModal }) => (
	<div onClick={openModal} className='login-button email-login-button'>
		<EmbedSvg
			path={SignInSvg}
			className='email-svg'
			symbolID='email-icon'
		/>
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
