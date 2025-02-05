import type { ActionTypes } from 'Actions/actions';

interface requestCalendarInventoriesAction {
	type: typeof ActionTypes.REQUEST_CALENDAR_INVENTORIES;
	payload: object;
}

interface receiveCalendarInventoriesAction {
	type: typeof ActionTypes.RECEIVE_CALENDAR_INVENTORIES;
	payload: object;
}

export type CalendarActionTypes =
	| requestCalendarInventoriesAction
	| receiveCalendarInventoriesAction;
