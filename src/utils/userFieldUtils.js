import { FIELD_NAME } from 'Constants/constants';

export const getCustomFieldEmail = ({ userFields }) => {
	if (userFields) {
		const index = userFields
			.first()
			.findIndex(item => item.get('name') === FIELD_NAME.EMAIL);
		return userFields.getIn([0, index, 'value']);
	}
	return '';
};

export const getCustomFieldPhone = ({ userFields }) => {
	if (userFields) {
		const index = userFields
			.first()
			.findIndex(item => item.get('name') === FIELD_NAME.PHONE);
		return userFields.getIn([0, index, 'value']);
	}
	return '';
};

export const getCustomFieldName = ({ userFields }) => {
	if (userFields) {
		const index = userFields
			.first()
			.findIndex(item => item.get('name') === FIELD_NAME.NAME);
		return userFields.getIn([0, index, 'value']);
	}
	return '';
};
