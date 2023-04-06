import { FIELD_NAME } from 'Constants/constants';

export const getCustomFieldEmail = ({ userFields }: any) => {
	if (userFields) {
		const index = userFields?.[0].findIndex(
			(item: any) => item?.name === FIELD_NAME.EMAIL,
		);
		return userFields?.[0]?.[index]?.value;
	}
	return '';
};

export const getCustomFieldPhone = ({ userFields }: any) => {
	if (userFields) {
		const index = userFields?.[0].findIndex(
			(item: any) => item?.name === FIELD_NAME.PHONE,
		);
		return userFields?.[0]?.[index]?.value;
	}
	return '';
};

export const getCustomFieldName = ({ userFields }: any) => {
	if (userFields) {
		const index = userFields?.[0].findIndex(
			(item: any) => item?.name === FIELD_NAME.NAME,
		);
		return userFields?.[0]?.[index]?.value;
	}
	return '';
};
