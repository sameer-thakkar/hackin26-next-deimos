import React from 'react';
import PropTypes from 'prop-types';

export default class CustomFieldsWrapper extends React.Component {
	static propTypes = {
		booking: PropTypes.object,
		product: PropTypes.object,
		forceValidate: PropTypes.bool,
		onDetailsChange: PropTypes.func.isRequired,
	};
	handleBlur = ({ index, customerIndex, value }) => {
		// find and update the store value
		const { userFields } = this.props.booking;
		const newUserFields = userFields.setIn(
			[customerIndex, index, 'value'],
			value,
		);
		this.props.onDetailsChange(newUserFields);
	};
}
