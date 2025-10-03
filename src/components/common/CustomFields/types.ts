import { type FieldValues } from 'react-hook-form';

export type FieldDataType = 'STRING' | 'NUMBER' | 'BOOLEAN' | 'DATE' | 'ENUM';

export interface FormData extends FieldValues {
	firstName: string;
	email: string;
	phoneNumber?: string;
	countryCode?: string;
	userFields?: Record<number, Record<string, any>>;
}

export interface UserField {
	id: number;
	required: boolean;
	tourId: number;
	vendorId: number;
	value: string;
	level: string;
	name: string;
	userFieldOptions: UserFieldOption[];
	dataType: FieldDataType;
	displayName: string;
	description: string;
	type: string;
	fieldID: number;
	edited: boolean;
}

export interface UserFieldOption {
	value: string;
	label?: string;
}

export interface UserFieldSchema {
	[fieldKey: string]: UserField & {
		defaultValue: string;
		type: string;
	};
}

export interface MultiUserSchema {
	[userIndex: number]: UserFieldSchema;
}

export interface FieldRendererProps {
	fieldData: UserField;
	field: any;
	hasError: boolean;
	fieldId: string;
	errorId?: string;
	isRequired: boolean;
	paxIndex: number;
	error?: string;
	subText?: string;
	label?: string;
	description?: string;
}

export interface CustomFieldsProps {
	schema: MultiUserSchema;
}

export interface FormSectionHeadingProps {
	title: string;
	subtitle: string;
	addExtraMargin?: boolean;
	qaMarker?: string;
	isMobile?: boolean;
}
