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
