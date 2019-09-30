import React from 'react';
import PropTypes from 'prop-types';
import CustomFields from './customFields';
import CustomFieldsWrapperBase from 'Components/common/customFieldsWrapper';
import LoginWrapper from 'Components/common/loginWrapper';

export default class CustomFieldsWrapper extends CustomFieldsWrapperBase {
	static propTypes = {
		booking: PropTypes.object,
		product: PropTypes.object,
		forceValidate: PropTypes.bool,
		onDetailsChange: PropTypes.func.isRequired,
		user: PropTypes.object,
	};
	render() {
		const { booking, user, forceValidate } = this.props;
		const { userFields } = booking;
		return (
			<div className='custom-fields-wrapper'>
				<CustomFields
					userFields={userFields}
					forceValidate={forceValidate}
					handleBlur={this.handleBlur}
				/>
				<LoginWrapper user={user} />
			</div>
		);
	}
}
