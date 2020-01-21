export const getCustomFieldEmail = ({ userFields }) => {
	if (userFields) {
		const index = userFields
			.first()
			.findIndex(item => item.get('name') === 'EMAIL');
		return userFields.getIn([0, index, 'value']);
	}
	return '';
};

export const getCustomFieldPhone = ({ userFields }) => {
	if (userFields) {
		const index = userFields
			.first()
			.findIndex(item => item.get('name') === 'PHONE');
		return userFields.getIn([0, index, 'value']);
	}
	return '';
};

export const getCustomFieldName = ({ userFields }) => {
	if (userFields) {
		const index = userFields
			.first()
			.findIndex(item => item.get('name') === 'NAME');
		return userFields.getIn([0, index, 'value']);
	}
	return '';
};

export default {
	getCustomFieldEmail,
	getCustomFieldPhone,
	getCustomFieldName,
};
