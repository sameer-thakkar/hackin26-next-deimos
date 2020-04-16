import React from 'react';
import { browserHistory } from 'react-router';
import PropTypes from 'prop-types';
import InputFieldValidated from '../common/inputFieldValidated';
import { notify } from 'Components/core/common/notify';
import { strings } from 'Constants/strings';
import Gen from 'Utils/gen';

class ResetPassword extends React.PureComponent {
	static propTypes = {
		user: PropTypes.object,
		resetAffiliatePassword: PropTypes.func,
		resetPassword: PropTypes.object,
	};

	state = {
		oldPasswordValue: '',
		newPasswordValue: '',
		newPasswordConfirmValue: '',
	};

	componentDidUpdate(prevProps, _prevState) {
		if (prevProps.resetPassword !== this.props.resetPassword) {
			if (this.props.resetPassword.success) {
				notify.show('Password changed', 'success', 4000);
				browserHistory.replace('/profile');
			}
		}
	}

	onChange = (value, name) => {
		this.setState({
			[name]: value,
		});
	};

	getOldPasswordField = () => (
		<div className='reset-password-input-field'>
			<InputFieldValidated
				className={'oldPassword'}
				label={strings.RESET_PASSWORD.OLD_PASSWORD}
				value={this.state.oldPasswordValue}
				onChange={value => this.onChange(value, 'oldPasswordValue')}
				autoFocus={false}
				validationFunc={Gen.isEmptyString}
				type={'password'}
			/>
			<div className='prompt'>Enter your old password</div>
		</div>
	);

	getNewPasswordField = () => (
		<div className='reset-password-input-field'>
			<InputFieldValidated
				className={'newPassword'}
				label={strings.RESET_PASSWORD.NEW_PASSWORD}
				value={this.state.newPasswordValue}
				onChange={value => this.onChange(value, 'newPasswordValue')}
				autoFocus={false}
				validationFunc={Gen.isEmptyString}
				type={'password'}
			/>
			<div className='prompt'>Enter your new password</div>
		</div>
	);

	getNewPasswordConfirmField = () => (
		<div className='reset-password-input-field'>
			<InputFieldValidated
				className={'newPassword_confirm'}
				label={strings.RESET_PASSWORD.CONFIRM_NEW_PASSWORD}
				value={this.state.newPasswordConfirmValue}
				onChange={value =>
					this.onChange(value, 'newPasswordConfirmValue')
				}
				autoFocus={false}
				errorText={strings.RESET_PASSWORD.ERROR_TEXT}
				validationFunc={this.validateNewPassword}
				type={'password'}
			/>
			<div className='prompt'>Please confirm your new password</div>
		</div>
	);

	checkForEmptyFields = () => {
		const { oldPasswordValue, newPasswordValue } = this.state;
		return (
			Gen.isEmptyString(oldPasswordValue) &&
			Gen.isEmptyString(newPasswordValue)
		);
	};

	handleResetPassword = () => {
		const {
			oldPasswordValue,
			newPasswordValue,
			newPasswordConfirmValue,
		} = this.state;
		const { email } = this.props.user;
		const data = {
			email,
			password: oldPasswordValue,
			newPassword: newPasswordValue,
		};
		if (
			this.validateNewPassword(newPasswordConfirmValue) &&
			this.checkForEmptyFields()
		) {
			this.props.resetAffiliatePassword(data);
		} else {
			notify.show('Enter Correct Details', 'error', 4000);
		}
	};

	resetState = () => {
		this.setState({
			oldPasswordValue: '',
			newPasswordValue: '',
			newPasswordConfirmValue: '',
		});
	};

	validateNewPassword = value =>
		value === this.state.newPasswordValue && Gen.isEmptyString(value);

	render() {
		return (
			<div className='reset-password-container'>
				<form>
					{this.getOldPasswordField()}
					{this.getNewPasswordField()}
					{this.getNewPasswordConfirmField()}
				</form>
				<div
					className='reset-password-button'
					onClick={this.handleResetPassword}
				>
					<span>Reset Password</span>
				</div>
			</div>
		);
	}
}

export default ResetPassword;
