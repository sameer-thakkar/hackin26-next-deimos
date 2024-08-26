import { Booking } from 'src/types/booking';

/**
 * Merges the userFields arrays from the given `bookings` object into a single array of userFields (booking.userFields),
 * removing any duplicate fields. Uniqueness is determined by the combination of field name, data type, and type.
 * Used for cart/cross-sell flow.
 * For single product flow, it just returns `userFields` array as is.
 *
 * @param bookings - An object containing bookings with userFields arrays. `(state.bookings)`
 * @returns An array containing the merged userFields arrays without duplicates.
 */
export function mergeUserFields(bookings: { [id: number]: Booking }) {
	const mergedUserFields = [];
	const productIds = Object.keys(bookings).map(Number);

	if (productIds.length === 1) {
		return bookings[productIds[0]].userFields;
	}

	// Find the maximum length of userFields arrays
	const maxLength = Math.max(
		...productIds.map(key => bookings[key]?.userFields?.length),
	);

	for (let i = 0; i < maxLength; i++) {
		const uniqueFields = new Map();

		productIds.forEach(key => {
			const userFields = bookings[key].userFields[i];
			if (userFields) {
				userFields.forEach(field => {
					const fieldKey = `${field.name}_${field.dataType}_${field.type}_${field.displayName}_${field.description}`;
					if (!uniqueFields.has(fieldKey)) {
						uniqueFields.set(fieldKey, field);
					}
				});
			}
		});

		mergedUserFields.push(Array.from(uniqueFields.values()));
	}

	return mergedUserFields;
}
