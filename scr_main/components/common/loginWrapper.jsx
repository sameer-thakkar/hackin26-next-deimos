import React from 'react';
import PropTypes from 'prop-types';
import FacebookLoginButton from 'Containers/common/facebookLoginButton';
import GoogleLoginButton from 'Containers/common/googleLoginButton';

const LoginWrapper = ({ user, ...otherProps }) => {
	if (user) {
		return null;
	}
	return (
		<div className='login-wrapper'>
			<FacebookLoginButton {...otherProps} />
			<GoogleLoginButton {...otherProps} />
		</div>
	);
};

LoginWrapper.propTypes = {
	user: PropTypes.object,
};

export default LoginWrapper;
