/* eslint no-underscore-dangle: 0 */
import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { connect } from 'react-redux';
import { checkPhoneNumberValidity } from 'Utils/bookingValidationUtils';
import {
	FIELD_ERROR,
	FLAGS_IMAGE,
	PREFERRED_COUNTRIES_CODES,
} from 'Constants/constants';
import {
	getBooking,
	getCurrentCountryCode,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { smoothScroll } from 'Utils/scrollUtils';
import Conditional from 'Components/common/conditional';
import { setUserDetails } from 'Actions/booking';
import { setUserAttributes } from 'Utils/analytics';
import { getBookingHeaderHeight } from 'Utils/gen';

const ReactTelInput = dynamic(() => import('react-telephone-input'), {
	ssr: false,
});

class CustomPhoneField extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		label: PropTypes.string.isRequired,
		onPhoneFieldBlur: PropTypes.func.isRequired,
		onPhoneFieldChange: PropTypes.func.isRequired,
		tryAutoScrollToView: PropTypes.func,
		type: PropTypes.string,
		booking: PropTypes.object,
		value: PropTypes.string,
		userField: PropTypes.object,
		autoComplete: PropTypes.string,
		required: PropTypes.bool,
		errorMessage: PropTypes.string,
		className: PropTypes.string,
		requestUserGeoLocation: PropTypes.func,
		userGeoLocation: PropTypes.object,
		currentCountryCode: PropTypes.string,
		onUserDetailsChange: PropTypes.func.isRequired,
	};

	state = {
		isEdited: false,
		isFocused: false,
		isError: false,
		value: '',
		initialDialCode: '',
		showTelephoneInputComponent: false,
	};

	componentDidMount() {
		const {
			userGeoLocation,
			requestUserGeoLocation,
			userField,
		} = this.props;
		const phoneNumber = userField?.get('value') || '';
		if (phoneNumber) {
			this.setState({
				value: phoneNumber,
			});
		}
		if (!(userGeoLocation && userGeoLocation.get('userCountryCode'))) {
			requestUserGeoLocation();
		} else {
			this.setState({
				showTelephoneInputComponent: true,
			});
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
			this.setState(
				{
					showTelephoneInputComponent: true,
				},
				() => {
					this.getInitialDialCode();
				},
			);
		}
	}

	getInitialDialCode = () => {
		if (
			this.reactTelephoneInputRef &&
			this.reactTelephoneInputRef.current &&
			this.reactTelephoneInputRef.current.__wrappedInstance &&
			this.reactTelephoneInputRef.current.__wrappedInstance.state &&
			this.reactTelephoneInputRef.current.__wrappedInstance.state
				.selectedCountry
		) {
			this.setState(
				{
					initialDialCode: this.reactTelephoneInputRef.current
						.__wrappedInstance.state.selectedCountry.dialCode,
				},
				() => {
					this.setValueAccordingToDialCode();
				},
			);
		}
	};

	setValueAccordingToDialCode = () => {
		const { initialDialCode } = this.state;
		if (initialDialCode && this.firstTimeRender) {
			this.setState({
				value: `+${initialDialCode}`,
			});
			this.firstTimeRender = false;
		}
	};

	handlePhoneFieldChange = (value, selectedCountry) => {
		const {
			id,
			booking,
			onUserDetailsChange,
			onPhoneFieldChange,
		} = this.props;
		const { userFields } = booking;
		this.setState({
			value,
		});
		if (selectedCountry) {
			const countryDialCode = selectedCountry.dialCode;
			this.setState({
				currentDialCode: `+${countryDialCode}`,
				errorMessage: null,
			});
			const newUserField = userFields.setIn(
				[0, 1, 'countryDialCode'],
				`+${countryDialCode}`,
			);
			onUserDetailsChange(id, newUserField);
			setUserAttributes({
				phoneCountryName: selectedCountry.name,
				countryDialCode,
			});
			onPhoneFieldChange(value, countryDialCode);
		} else onPhoneFieldChange(value);
	};

	handlePhoneFieldBlur = (value, selectedCountry) => {
		const { onPhoneFieldBlur } = this.props;
		this.setState({
			value,
			errorMessage: this.isValid() ? null : FIELD_ERROR.PHONE,
		});
		if (selectedCountry) {
			const countryDialCode = selectedCountry.dialCode;
			onPhoneFieldBlur(value, countryDialCode);
		} else onPhoneFieldBlur(value);
	};

	handleScrollToTop = () => {
		smoothScroll(
			this.phoneInputComponentRef.current,
			500,
			null,
			window,
			false,
			getBookingHeaderHeight() + 10,
		);
	};

	isValid = () => {
		const { value, currentDialCode } = this.state;
		return checkPhoneNumberValidity({
			value,
			countryDialCode: currentDialCode,
		});
	};

	reactTelephoneInputRef = React.createRef();

	phoneInputComponentRef = React.createRef();

	firstTimeRender = true;

	render() {
		const {
			label,
			type,
			required,
			userGeoLocation,
			currentCountryCode,
		} = this.props;
		const { value, showTelephoneInputComponent, errorMessage } = this.state;
		const { userCountryCode } = userGeoLocation;
		const defaultCountry = userCountryCode
			? userCountryCode.toLowerCase()
			: currentCountryCode;
		const preferredCountries = showTelephoneInputComponent
			? [
					defaultCountry,
					currentCountryCode.toLowerCase(),
					...PREFERRED_COUNTRIES_CODES,
			  ]
			: PREFERRED_COUNTRIES_CODES;
		const trimmedPreferredCountries = [
			...new Set(preferredCountries),
		].slice(0, 4);
		return (
			<div
				className='core-text-input-wrapper'
				ref={this.phoneInputComponentRef}
				onClick={this.handleScrollToTop}
			>
				{label ? (
					<div className='core-text-input-label'>{label}</div>
				) : null}
				{showTelephoneInputComponent ? (
					<ReactTelInput
						type={type || 'text'}
						name={label}
						defaultCountry={defaultCountry}
						preferredCountries={trimmedPreferredCountries}
						ref={this.reactTelephoneInputRef}
						flagsImagePath={FLAGS_IMAGE}
						onChange={this.handlePhoneFieldChange}
						onBlur={this.handlePhoneFieldBlur}
						autoFormat={true}
						autoFocus={false}
						className={`core-text-input ${
							required && !value ? 'input-empty' : ''
						} ${errorMessage ? 'input-error' : ''}`}
						{...(value && { value })}
					/>
				) : null}
				<Conditional if={errorMessage}>
					<p className='core-text-input-error'>{errorMessage}</p>
				</Conditional>
			</div>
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
