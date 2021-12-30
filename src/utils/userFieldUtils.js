import { FIELD_NAME } from 'Constants/constants';

export const getCustomFieldEmail = ({ userFields }) => {
	if (userFields) {
		const index = userFields?.[0].findIndex(
			item => item?.name === FIELD_NAME.EMAIL,
		);
		return userFields?.[0]?.[index]?.value;
	}
	return '';
};

export const getCustomFieldPhone = ({ userFields }) => {
	if (userFields) {
		const index = userFields?.[0].findIndex(
			item => item?.name === FIELD_NAME.PHONE,
		);
		return userFields?.[0]?.[index]?.value;
	}
	return '';
};

export const getCustomFieldName = ({ userFields }) => {
	if (userFields) {
		const index = userFields?.[0].findIndex(
			item => item?.name === FIELD_NAME.NAME,
		);
		return userFields?.[0]?.[index]?.value;
	}
	return '';
};
