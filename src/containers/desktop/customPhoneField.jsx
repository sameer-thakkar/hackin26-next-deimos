import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import dynamic from 'next/dynamic';
import CustomFieldWrapper from 'Components/common/customFieldWrapper';
import { setUserDetails } from 'Actions/booking';
import {
	DEVICE_TYPE,
	FLAGS_IMAGE,
	PREFERRED_COUNTRIES_CODES,
} from 'Constants/constants';
import {
	getBooking,
	getCurrentCountryCode,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { checkPhoneNumberValidity } from 'Utils/bookingValidationUtils';
import { setUserAttributes } from 'Utils/analytics';

const ReactTelInput = dynamic(() => import('react-telephone-input'), {
	ssr: false,
});

class CustomPhoneField extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		field: PropTypes.object.isRequired,
		className: PropTypes.string.isRequired,
		label: PropTypes.string.isRequired,
		onBlur: PropTypes.func.isRequired,
		index: PropTypes.number.isRequired,
		customerIndex: PropTypes.number.isRequired,
		forceValidate: PropTypes.bool.isRequired,
		validationFunc: PropTypes.func.isRequired,
		prompt: PropTypes.string,
		incorrectHTML: PropTypes.node,
		type: PropTypes.string,
		booking: PropTypes.object,
		autoComplete: PropTypes.string,
		disableTranslate: PropTypes.bool,
		platform: PropTypes.string,
		requestUserGeoLocation: PropTypes.func,
		userGeoLocation: PropTypes.object,
		currentCountryCode: PropTypes.string,
		onUserDetailsChange: PropTypes.func.isRequired,
	};

	state = {
		value: '',
		isEdited: false,
		isFocused: false,
		unFormattedValue: null,
		showTelephoneInputComponent: false,
		currentDialCode: '',
	};

	componentDidMount() {
		const { userGeoLocation, requestUserGeoLocation, field } = this.props;
		const { value } = this.state;
		const phoneNumber = field ? field.get('value') : '';
		if (value || phoneNumber) {
			this.handlePhoneFieldClick();
			this.onFocus();
			this.setState({
				value: phoneNumber,
			});
		}
		if (!(userGeoLocation && userGeoLocation.get('userCountryCode'))) {
			requestUserGeoLocation();
		} else {
			this.setState({
				receivedUserGeoLocation: true,
			});
		}
	}

	componentWillReceiveProps(nextProps) {
		const { field: oldField } = this.props;
		const { field: newField } = nextProps;
		if (oldField.get('value') !== newField.get('value')) {
			this.setState({ value: newField.get('value') });
		}
	}

	componentDidUpdate(prevProps) {
		const {
			userGeoLocation: { isFetching, userCountryCode },
		} = this.props;
		const {
			userGeoLocation: { userCountryCode: prevUserCountryCode },
		} = prevProps;
		if (userCountryCode !== prevUserCountryCode && !isFetching) {
			this.setState({
				receivedUserGeoLocation: true,
			});
		}
	}

	onChange = (e, selectedCountry) => {
		const { id, booking, onUserDetailsChange } = this.props;
		const { userFields } = booking;
		if (e && selectedCountry) {
			const countryDialCode = selectedCountry.dialCode;
			this.setState({
				value: e,
				unFormattedValue: e,
				showTelephoneInputComponent: true,
				currentDialCode: `+${countryDialCode}`,
			});
			const newUserField = userFields.setIn(
				[0, 2, 'countryDialCode'],
				`+${countryDialCode}`,
			);
			onUserDetailsChange(id, newUserField);
			setUserAttributes({
				phoneCountryName: selectedCountry.name,
				countryDialCode,
			});
		}
	};

	onBlur = e => {
		const { onBlur } = this.props;
		this.onChange(e);
		if (onBlur && e) {
			this.handleBlur(e);
		}
	};

	onFocus = () => {
		this.setState({
			isFocused: true,
		});
	};

	getPhoneFieldHTML(data) {
		const {
			className,
			label,
			type,
			autoComplete,
			disableTranslate,
			platform,
			userGeoLocation,
			currentCountryCode,
		} = this.props;
		const {
			value,
			isFocused,
			showTelephoneInputComponent,
			receivedUserGeoLocation,
		} = this.state;
		const {
			hasToShake,
			shouldValidate,
			errorMessage,
			inputStateClass,
		} = data;
		const { userCountryCode } = userGeoLocation;
		const defaultCountry = userCountryCode
			? userCountryCode.toLowerCase()
			: currentCountryCode;
		const preferredCountries = receivedUserGeoLocation
			? [
					defaultCountry,
					currentCountryCode.toLowerCase(),
					...PREFERRED_COUNTRIES_CODES,
			  ]
			: PREFERRED_COUNTRIES_CODES;
		const trimmedPreferredCountries = [
			...new Set(preferredCountries),
		].slice(0, 4);
		return receivedUserGeoLocation ? (
			<div className={disableTranslate ? 'notranslate' : ''}>
				<div
					className={`input-field-validated-wrapper ${
						hasToShake ? 'shake' : ''
					} ${shouldValidate && !this.isValid() ? 'error' : ''}`}
				>
					<div className='input-field-animated-wrapper'>
						<div className={`input-field-animated ${className}`}>
							{showTelephoneInputComponent ? (
								<ReactTelInput
									id={className}
									name={label}
									flagsImagePath={FLAGS_IMAGE}
									className={
										value && isFocused ? 'filled' : ''
									}
									type={type || 'text'}
									value={value}
									defaultCountry={defaultCountry}
									preferredCountries={
										trimmedPreferredCountries
									}
									onChange={this.onChange}
									onBlur={this.onBlur}
									onFocus={this.onFocus}
									autoFocus={false}
									autoFormat={true}
									autoComplete={autoComplete || 'off'}
								/>
							) : (
								<input
									className='input-placeholder'
									onFocus={this.handlePhoneFieldClick}
								/>
							)}
							<span
								className={`label-phone
												${showTelephoneInputComponent ? 'telephone-input-label-animated' : ''}
												${
													showTelephoneInputComponent &&
													platform ===
														DEVICE_TYPE.MOBILE
														? 'hidden-phone-label'
														: ''
												}`}
								htmlFor={className}
								onClick={this.handlePhoneFieldClick}
							>
								{label}
							</span>
						</div>
					</div>
					{errorMessage ? (
						<span className={`error-feedback ${inputStateClass}`}>
							{errorMessage}
						</span>
					) : null}
				</div>
			</div>
		) : null;
	}

	getPhoneField = () => {
		const { isEdited, isFocused } = this.state;
		const { incorrectHTML } = this.props;
		const hasToShake = isEdited && !this.isValid() && !isFocused;
		const shouldValidate = isEdited && !isFocused;
		let errorMessage = '';
		let inputStateClass = '';
		if (shouldValidate) {
			const isValid = this.isValid();
			errorMessage = isValid ? '' : incorrectHTML;
			inputStateClass = isValid ? 'correct' : 'wrong';
		}
		const data = {
			hasToShake,
			shouldValidate,
			errorMessage,
			inputStateClass,
		};
		return this.getPhoneFieldHTML(data);
	};

	isValid = () => {
		const { unFormattedValue, currentDialCode } = this.state;
		return checkPhoneNumberValidity({
			value: unFormattedValue,
			countryDialCode: currentDialCode,
		});
	};

	handleBlur = value => {
		const { index, customerIndex, onBlur } = this.props;
		if (value) {
			this.setState({
				isEdited: true,
				isFocused: false,
			});
		}
		if (onBlur) {
			onBlur({ index, customerIndex, value });
		}
	};

	handlePhoneFieldClick = () => {
		this.setState({
			showTelephoneInputComponent: true,
		});
	};

	render() {
		const phoneFieldHTML = this.getPhoneField();
		return (
			<CustomFieldWrapper
				key={this.props.index}
				className={this.props.className}
			>
				{phoneFieldHTML}
			</CustomFieldWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.router.query.id,
	userGeoLocation: getUserGeoLocation(state),
	currentCountryCode: getCurrentCountryCode(state),
	booking: getBooking(state, ownProps.router.query.id),
});

const mapDispatchToProps = dispatch => ({
	requestUserGeoLocation() {
		dispatch(fetchUserGeoLocation());
	},
	onUserDetailsChange(id, userDetails) {
		dispatch(setUserDetails(id, userDetails));
	},
});

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(CustomPhoneField),
);
