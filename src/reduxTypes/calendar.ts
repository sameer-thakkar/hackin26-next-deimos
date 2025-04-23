import type { ActionTypes } from 'Actions/actions';

interface requestCalendarInventoriesAction {
	type: typeof ActionTypes.REQUEST_CALENDAR_INVENTORIES;
	payload: object;
}

interface receiveCalendarInventoriesAction {
	type: typeof ActionTypes.RECEIVE_CALENDAR_INVENTORIES;
	payload: object;
}
``;

interface removeDateFromInventoryAction {
	type: typeof ActionTypes.REMOVE_DATE_FROM_INVENTORY;
	payload: object;
}

export type CalendarActionTypes =
	| requestCalendarInventoriesAction
	| receiveCalendarInventoriesAction
	| removeDateFromInventoryAction;
