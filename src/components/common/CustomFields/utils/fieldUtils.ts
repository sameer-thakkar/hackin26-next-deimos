import { strings } from 'Constants/strings';

import { FIELD_IDENTIFIERS, USER_FIELD_TYPES } from '../constants';
import { isFieldType } from '../hooks';
import type { UserField } from '../types';

export const getUserFieldLabel = (
	fieldData: UserField & { defaultValue: string; type: string },
) => {
	const fieldType =
		USER_FIELD_TYPES[fieldData.type as keyof typeof USER_FIELD_TYPES];

	if (isFieldType(fieldData, FIELD_IDENTIFIERS.PHONE, fieldType)) {
		return strings.PHONE_INPUT_FIELD.displayname;
	} else if (isFieldType(fieldData, FIELD_IDENTIFIERS.EMAIL, fieldType)) {
		return strings.CPCF_EMAIL.displayname;
	} else {
		return fieldData.displayName;
	}
};

export const isEmailField = (
	fieldData: UserField & { defaultValue: string; type: string },
) => {
	return fieldData.name?.toLowerCase().includes('email');
};

export const isPhoneField = (
	fieldData: UserField & { defaultValue: string; type: string },
) => {
	return fieldData.name?.toLowerCase().includes('phone');
};
