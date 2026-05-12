import React from 'react';
import Router from 'next/router';

import { isEmptyString } from 'Utils/gen';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import InputFieldValidated from '../common/inputFieldValidated';
import { notify } from '../common/notify';

type Props = {
	user?: any;
	resetAffiliatePassword?: (...args: any[]) => any;
	resetPassword?: any;
	intl: TIntlAdapter<string, string>;
};

type State = any;

class ResetPassword extends React.PureComponent<Props, State> {
	getIntl(): TIntlAdapter<string, string> {
		return this.props.intl;
	}

	state = {
		oldPasswordValue: '',
		newPasswordValue: '',
		newPasswordConfirmValue: '',
	};

	componentDidUpdate(prevProps: Props, _prevState: State) {
		if (prevProps.resetPassword !== this.props.resetPassword) {
			if (this.props.resetPassword.success) {
				notify.show({
					text: 'Password changed',
					type: 'success',
					timeout: 4000,
				});
				Router.replace('/profile');
			}
		}
	}

	onChange = (value: any, name: any) => {
		this.setState({
			[name]: value,
		});
	};

	getOldPasswordField = () => {
		const intl = this.getIntl();
		return (
			<div className='reset-password-input-field'>
				<InputFieldValidated
					className={'oldPassword'}
					label={intl.t('RESET_PASSWORD.OLD_PASSWORD')}
					value={this.state.oldPasswordValue}
					onChange={value => this.onChange(value, 'oldPasswordValue')}
					autoFocus={false}
					validationFunc={isEmptyString}
					type={'password'}
				/>
				<div className='prompt'>Enter your old password</div>
			</div>
		);
	};

	getNewPasswordField = () => {
		const intl = this.getIntl();
		return (
			<div className='reset-password-input-field'>
				<InputFieldValidated
					className={'newPassword'}
					label={intl.t('RESET_PASSWORD.NEW_PASSWORD')}
					value={this.state.newPasswordValue}
					onChange={value => this.onChange(value, 'newPasswordValue')}
					autoFocus={false}
					validationFunc={isEmptyString}
					type={'password'}
				/>
				<div className='prompt'>Enter your new password</div>
			</div>
		);
	};

	getNewPasswordConfirmField = () => {
		const intl = this.getIntl();
		return (
			<div className='reset-password-input-field'>
				<InputFieldValidated
					className={'newPassword_confirm'}
					label={intl.t('RESET_PASSWORD.CONFIRM_NEW_PASSWORD')}
					value={this.state.newPasswordConfirmValue}
					onChange={value =>
						this.onChange(value, 'newPasswordConfirmValue')
					}
					autoFocus={false}
					errorText={intl.t('RESET_PASSWORD.ERROR_TEXT')}
					validationFunc={this.validateNewPassword}
					type={'password'}
				/>
				<div className='prompt'>Please confirm your new password</div>
			</div>
		);
	};

	checkForEmptyFields = () => {
		const { oldPasswordValue, newPasswordValue } = this.state;
		return (
			isEmptyString(oldPasswordValue) && isEmptyString(newPasswordValue)
		);
	};

	handleResetPassword = () => {
		const { oldPasswordValue, newPasswordValue, newPasswordConfirmValue } =
			this.state;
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
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			this.props.resetAffiliatePassword(data);
		} else {
			notify.show({
				text: 'Enter Correct Details',
				type: 'error',
				timeout: 4000,
			});
		}
	};

	resetState = () => {
		this.setState({
			oldPasswordValue: '',
			newPasswordValue: '',
			newPasswordConfirmValue: '',
		});
	};

	validateNewPassword = (value: any) =>
		value === this.state.newPasswordValue && isEmptyString(value);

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

export default function ResetPasswordWrapper(props: Omit<Props, 'intl'>) {
	const intl = useIntlAdapter() as TIntlAdapter<string, string>;
	return <ResetPassword {...props} intl={intl} />;
}
