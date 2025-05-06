import type { String } from '@headout/pixie/types';

export const findTourEntry = (
	comboSelections: Record<String, any>,
	bookingId: string | number,
) =>
	Object.entries(comboSelections)?.find(
		([_tourId, selections]) =>
			Number((selections as any).bookingId) === Number(bookingId),
	) ?? [];
