import React from 'react';
import PropTypes from 'prop-types';
import dynamic from 'next/dynamic';
const CustomTextField = dynamic(() => import('./customTextField'));
const CustomDropdownField = dynamic(() => import('./customDropdownField'));
const CustomFullnameField = dynamic(() => import('./customFullnameField'));
import { getUserFieldValidationFunc } from 'Utils/bookingValidationUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import EmbedSvg from './embedSVG';
import { strings } from 'Constants/strings';
import LSpan from './localizedTags/localizedSpan';
const CustomEmailField = dynamic(() => import('./customEmailField'));
const CustomPhoneField = dynamic(() =>
	import('Containers/desktop/customPhoneField'),
);
import PlatformUtils from 'Utils/platformUtils';
import { GIFT_CARD_USER_FIELDS } from 'Constants/constants';

class CustomFields extends React.Component {
	static propTypes = {
		userFields: PropTypes.object,
		forceValidate: PropTypes.bool.isRequired,
		handleBlur: PropTypes.func,
		onUserDetailsChange: PropTypes.func,
		userGeoLocation: PropTypes.object,
		currentCountryCode: PropTypes.string,
		cookies: PropTypes.object.isRequired,
	};

	getValidateFunction = ({ name }) => {
		return getUserFieldValidationFunc({ name });
	};

	getErrorSvg = () => (
		<EmbedSvg path={this.productPageSvg} symbolID='card-error' />
	);

	getIncorrectHTML = name => {
		if (name === 'EMAIL' || name === 'PHONE') {
			return strings.INPUT_SECTION.INVALID;
		}
		return this.getErrorSvg();
	};

	getFieldHTML = (field, index, customerIndex) => {
		const { handleBlur, forceValidate } = this.props;
		const displayName = field.get('displayName');
		const dataType = field.get('dataType');
		const fieldID = field.get('id');
		const name = field.get('name');
		let displayNameLabel = this.getDisplayName(displayName);
		const validateFunction = this.getValidateFunction(field);
		const uniqueIdForLabel = `${fieldID}_${customerIndex}`;

		// prompt
		let prompt = null;
		let type = 'text';
		let classNameCustom = '';
		let autoComplete = 'off';
		let disableTranslate = false;
		if (name === 'EMAIL') {
			displayNameLabel = strings.CPCF_EMAIL.displayname;
			prompt = strings.CPCF_EMAIL.prompt;
		} else if (name === 'PHONE') {
			displayNameLabel = strings.CPCF_PHONE.displayname;
			type = 'tel';
			autoComplete = 'tel';
			disableTranslate = true;
		} else if (name === 'CUSTOM' && displayName === 'WEIGHT') {
			classNameCustom = 'weight-field';
		}

		classNameCustom = `${classNameCustom} ${uniqueIdForLabel}`;
		// IncorrectHTML
		const incorrectHTML = this.getIncorrectHTML(name);
		// Showing nothing on correct HTML
		if (name === 'NAME') {
			return (
				<CustomFullnameField
					key={index}
					field={field}
					className={classNameCustom}
					label={displayNameLabel}
					onBlur={handleBlur}
					index={index}
					customerIndex={customerIndex}
					forceValidate={forceValidate}
					validationFunc={validateFunction}
					prompt={prompt}
					incorrectHTML={incorrectHTML}
					disableTranslate={true}
				/>
			);
		} else if (name === 'PHONE') {
			return (
				<CustomPhoneField
					key={index}
					field={field}
					className={classNameCustom}
					label={displayNameLabel}
					onBlur={handleBlur}
					index={index}
					platform={PlatformUtils.detectDevice()}
					customerIndex={customerIndex}
					forceValidate={forceValidate}
					validationFunc={validateFunction}
					prompt={prompt}
					incorrectHTML={incorrectHTML}
					type={type}
					autoComplete={autoComplete}
					disableTranslate={disableTranslate}
				/>
			);
		} else if (dataType === 'ENUM') {
			return (
				<CustomDropdownField
					key={index}
					field={field}
					className={classNameCustom}
					label={displayNameLabel}
					onBlur={handleBlur}
					index={index}
					customerIndex={customerIndex}
					forceValidate={forceValidate}
					validationFunc={validateFunction}
					prompt={prompt}
					incorrectHTML={incorrectHTML}
					autoComplete={autoComplete}
				/>
			);
		} else if (name === 'EMAIL') {
			return (
				<CustomEmailField
					key={index}
					field={field}
					className={classNameCustom}
					label={displayNameLabel}
					onBlur={handleBlur}
					index={index}
					prompt={prompt}
					customerIndex={customerIndex}
					incorrectHTML={incorrectHTML}
					forceValidate={forceValidate}
					validationFunc={validateFunction}
				/>
			);
		}
		return (
			<CustomTextField
				key={index}
				field={field}
				className={classNameCustom}
				label={displayNameLabel}
				onBlur={handleBlur}
				index={index}
				customerIndex={customerIndex}
				forceValidate={forceValidate}
				validationFunc={validateFunction}
				prompt={prompt}
				incorrectHTML={incorrectHTML}
				type={type}
				autoComplete={autoComplete}
				disableTranslate={disableTranslate}
			/>
		);
	};

	getPrimaryCustomerFieldsForm = () => {
		const primaryCustomerFormData = this.props.userFields
			.get(0)
			.map((field, index) => this.getFieldHTML(field, index, 0));
		const primaryDetailsHeader = strings.CP_USER_DETAILS_FORM;
		const primaryDetailsSubheader = strings.CP_SUBTEXT_DETAILS_FORM;
		return (
			<div>
				<div className='user-details-header sub-header'>
					<LSpan>{primaryDetailsHeader}</LSpan>
				</div>
				<div className='user-details-subtext sub-header'>
					<LSpan>{primaryDetailsSubheader}</LSpan>
				</div>
				<div className='user-fields-wrapper'>
					{primaryCustomerFormData}
				</div>
			</div>
		);
	};

	getRemainingCustomerFieldsForm = () => {
		const { userFields } = this.props;
		const allCustomerForm = userFields
			.slice(1)
			.map((customer, customerIndex) => (
				<div key={customerIndex} className='custom-fields-wrapper'>
					<div className='user-details-header sub-sub-header'>
						<span>{`Guest ${customerIndex + 2}`}</span>
					</div>
					<div className='user-fields-wrapper'>
						{customer.map((field, index) =>
							this.getFieldHTML(field, index, customerIndex + 1),
						)}
					</div>
				</div>
			));

		if (userFields.size > 1 && userFields.get(1).size > 0) {
			return allCustomerForm;
		}
		return null;
	};

	getDisplayName = displayName => {
		const result = capitalizeFirstLetter(displayName);
		if (displayName === 'WEIGHT') {
			return `${result} in kgs`;
		}
		if (displayName === GIFT_CARD_USER_FIELDS.EMAIL) {
			return strings.CPCF_EMAIL.displayname;
		}
		if (displayName === GIFT_CARD_USER_FIELDS.NAME) {
			return strings.PMPCMN_FULL_NAME;
		}
		return result;
	};

	productPageSvg = require('Static/svg/product.svg');
}

export default CustomFields;
