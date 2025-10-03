import type { FieldDataType } from './types';

export const FIELD_TYPE_MAPPING: Record<FieldDataType, string> = {
	STRING: 'string',
	NUMBER: 'number',
	BOOLEAN: 'boolean',
	DATE: 'date',
	ENUM: 'enum',
} as const;

export const USER_FIELD_TYPES = {
	NAME: 'text',
	EMAIL: 'email',
	PHONE: 'phone',
	NUMBER: 'number',
	DATE: 'date',
	TIME: 'time',
	SELECT: 'select',
	ENUM: 'enum',
	CUSTOM: 'custom',
} as const;

export const FIELD_IDENTIFIERS = {
	PHONE: ['phone', 'PHONE'],
	EMAIL: ['email', 'EMAIL'],
	INTEGER: ['int', 'INT'],
	FLOAT: ['float', 'FLOAT'],
} as const;
