import React from 'react';
import CustomFields from './customFields';
import CustomFieldsWrapperBase from '../common/customFieldsWrapper';

export default class CustomFieldsWrapper extends CustomFieldsWrapperBase {
	render() {
		const { userFields } = this.props.booking;
		return (
			<CustomFields
				userFields={userFields}
				forceValidate={this.props.forceValidate}
				handleBlur={this.handleBlur}
			/>
		);
	}
}
