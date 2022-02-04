import React from 'react';
import PropTypes from 'prop-types';
// import FacebookLoginButton from 'Containers/common/facebookLoginButton';
import GoogleLoginButton from 'Containers/common/googleLoginButton';
import EmailLoginButton from 'Containers/common/emailLoginButton';
import Conditional from 'Components/common/conditional';

const LoginWrapper = ({ user, className, hideEmailButton, ...otherProps }) => (
	<Conditional if={!user}>
		<div className={`login-wrapper ${className || ''}`}>
			{/* <FacebookLoginButton {...otherProps} /> */}
			<GoogleLoginButton {...otherProps} />
			<Conditional if={!hideEmailButton}>
				<EmailLoginButton />
			</Conditional>
		</div>
	</Conditional>
);

LoginWrapper.propTypes = {
	user: PropTypes.object,
	hideEmailButton: PropTypes.bool,
};

export default LoginWrapper;
