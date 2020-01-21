import React from 'react';
import PropTypes from 'prop-types';
import InputFieldAnimated from './inputFieldAnimated';
import InputFieldValidated from './inputFieldValidated';
import ValidationUtils from 'Utils/validationUtils';

import LSpan from '../core/common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';

class UserDetails extends React.Component {
	static propTypes = {
		booking: PropTypes.object,
		forceValidate: PropTypes.bool,
		onDetailsChange: PropTypes.func.isRequired,
		onUserNameComplete: PropTypes.func,
	};
	shouldComponentUpdate(nextProps) {
		return (
			nextProps.booking !== this.props.booking ||
			nextProps.forceValidate !== this.props.forceValidate ||
			nextProps.onDetailsChange !== this.props.onDetailsChange ||
			nextProps.onUserNameComplete !== this.props.onUserNameComplete
		);
	}

	onNameChange = name => {
		this.handleChange({ name });
	};

	onEmailChange = email => {
		this.handleChange({ email });
	};

	onPhoneChange = phone => {
		this.handleChange({ phone });
	};

	onAddressChange = address => {
		this.handleChange({ address });
	};

	// Adding address field for phone reservations, until custom fields are implemented
	getAddressField() {
		const idsForAddressField = [749, 3766, 2345, 3861];
		if (idsForAddressField.indexOf(this.props.booking.get('id')) !== -1) {
			return (
				<div className='address-wrapper'>
					<InputFieldAnimated
						className='address'
						label='Address'
						value={this.props.booking.getIn([
							'userFields',
							'address',
						])}
						onChange={this.onAddressChange}
					/>
				</div>
			);
		}
		return '';
	}

	handleChange = ({ name, email, phone, address }) => {
		let { userFields } = this.props.booking;
		if (name || name === '') {
			userFields = userFields.set('name', name);
		}
		if (email || email === '') {
			userFields = userFields.set('email', email);
		}
		if (phone || phone === '') {
			userFields = userFields.set('phone', phone);
		}
		if (address || address === '') {
			userFields = userFields.set('address', address);
		}
		this.props.onDetailsChange(userFields);
	};

	render() {
		const { userFields } = this.props.booking;
		return (
			<div className='user-details-wrapper'>
				<div className='user-details-header sub-header'>
					<LSpan>{strings.CPUD_ENTER_DETAILS}</LSpan>
				</div>
				<div className='user-details-subtext sub-header'>
					<LSpan>{strings.CP_SUBTEXT_DETAILS_FORM}</LSpan>
				</div>
				<div className='user-fields-wrapper'>
					<div className='full-name-wrapper field-wrapper'>
						<InputFieldValidated
							className='full-name'
							label='Full Name'
							value={userFields.get('name')}
							onChange={this.onNameChange}
							onBlur={this.props.onUserNameComplete}
							autoComplete='cc-name'
							autoFocus={true}
							successText=''
							errorText=''
							forceValidate={this.props.forceValidate}
							validationFunc={ValidationUtils.checkFullName}
						/>
					</div>
					<div className='email-id-wrapper'>
						<div className='field-wrapper'>
							<InputFieldValidated
								className='email-id'
								label='Email Id'
								value={userFields.get('email')}
								onChange={this.onEmailChange}
								autoComplete='email'
								errorText={strings.INPUT_SECTION.INVALID}
								forceValidate={this.props.forceValidate}
								validationFunc={ValidationUtils.checkEmail}
							/>
						</div>
						<div className='prompt'>
							<LSpan>{strings.CPUD_YOUR_TICKETS_SENT_HERE}</LSpan>
						</div>
					</div>
					<div className='phone-number-wrapper'>
						<div className='field-wrapper'>
							<InputFieldValidated
								className='phone-number'
								label='Mobile'
								value={userFields.get('phone')}
								onChange={this.onPhoneChange}
								autoComplete='tel'
								errorText={strings.INPUT_SECTION.INVALID}
								forceValidate={this.props.forceValidate}
								validationFunc={ValidationUtils.checkPhone}
							/>
						</div>
						<div className='prompt'>
							<LSpan>{strings.CPUD_MENTION_COUNTRY}</LSpan>
						</div>
					</div>
					{this.getAddressField()}
				</div>
			</div>
		);
	}
}

export default UserDetails;
