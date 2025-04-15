import type { Booking } from 'src/types/booking';

import { capitalizeFirstLetterAndLowercaseRest } from './stringUtils';

/**
 * Merges the userFields arrays from the given `bookings` object into a single array of userFields (booking.userFields),
 * removing any duplicate fields. Uniqueness is determined by the combination of field name, data type, type, displayName and description.
 * Used for cart/cross-sell flow.
 * For single product flow, it just returns `userFields` array as is.
 *
 * @param bookings - An object containing bookings with userFields arrays. `(state.bookings)`
 * @returns An array containing the merged userFields arrays without duplicates.
 */
export function mergeUserFields(bookings: { [id: number]: Booking }) {
	const mergedUserFields = [];
	const productIds = Object.keys(bookings)
		.map(Number)
		.filter(id => !isNaN(id));

	if (productIds.length === 1) {
		return bookings[productIds[0]].userFields;
	}

	// Find the maximum length of userFields arrays
	const maxLength = Math.max(
		...productIds.map(key => bookings[key]?.userFields?.length),
	);

	for (let i = 0; i < maxLength; i++) {
		const orderedFields: any[] = [];
		const seenFields = new Set<string>();

		productIds.forEach(key => {
			const userFields = bookings[key].userFields[i];
			if (userFields) {
				userFields.forEach(field => {
					const fieldKey = `${field.name}_${field.dataType}_${field.type}_${field.displayName}_${field.description}`;
					if (!seenFields.has(fieldKey)) {
						orderedFields.push(field);
						seenFields.add(fieldKey);
					}
				});
			}
		});

		mergedUserFields.push(orderedFields);
	}

	return mergedUserFields;
}

export const getDisplayName = (displayName: string, lang = 'en') => {
	const result =
		lang === 'en'
			? capitalizeFirstLetterAndLowercaseRest(displayName)
			: displayName;

	if (displayName === 'WEIGHT') {
		return `${result} in kgs`;
	}

	return result;
};
