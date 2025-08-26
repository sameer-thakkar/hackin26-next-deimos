import { useFormContext } from 'react-hook-form';

import { getNestedValue } from 'Utils/gen';

export const useFormField = (
	name: string,
	validationRules?: Record<string, unknown>,
) => {
	const {
		register,
		formState: { errors, touchedFields, dirtyFields },
	} = useFormContext();

	const enhancedRules = validationRules
		? {
				...validationRules,
				deps: [],
		  }
		: undefined;

	const nestedError = getNestedValue(errors, name) as
		| { message?: string }
		| undefined;
	const error = nestedError?.message;

	return {
		field: register(name, enhancedRules),
		error: error,
		isTouched: !!getNestedValue(touchedFields, name),
		isDirty: !!getNestedValue(dirtyFields, name),
		isPristine: !getNestedValue(dirtyFields, name),
	};
};
