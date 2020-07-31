import { Record } from 'immutable';

class LoginConfig extends Record(
	{
		showGoogleLoginButton: false,
		showWrapper: true,
	},
	'Login',
) {
	public showGoogleLoginButton: boolean;
	public showWrapper: boolean;
}

export default LoginConfig;
