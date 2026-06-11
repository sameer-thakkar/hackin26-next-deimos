import { HIDE_SCARCITY_BOOSTERS_TGIDS } from 'Constants/constants';

export const isCalendarDateScarce = (
	inventory:
		| { boosters?: { scarcity?: { show?: boolean } } }
		| undefined
		| null,
): boolean => Boolean(inventory?.boosters?.scarcity?.show);

export const isSomeCalendarDateScarce = (
	inventoryMap: Record<string, any>,
): boolean =>
	Object.values(inventoryMap).some((inventory: any) =>
		isCalendarDateScarce(inventory),
	);

export const hideScarcityBoosters = (id: number | undefined): boolean =>
	id !== undefined && HIDE_SCARCITY_BOOSTERS_TGIDS.includes(id);
