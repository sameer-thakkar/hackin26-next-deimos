import {
	createUserFieldModel,
	type customUserFieldModelType,
	type customUserFieldType,
} from 'Models/customField';

export const formatUserFields = (
	userFields: customUserFieldType[],
	selectedVendorId: number,
): customUserFieldModelType[] =>
	userFields.map((field: customUserFieldType) =>
		createUserFieldModel(field, selectedVendorId),
	);
