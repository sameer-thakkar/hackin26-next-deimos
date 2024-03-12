// BASE

export type TPOIOperatingDaySchedule = {
	dayOfWeek: string;
	openingTime: string | null;
	closingTime: string | null;
	lastEntryTime: string | null;
	isClosed: boolean;
};

export type TPOIOperatingSchedule = {
	startDate: string;
	endDate: string;
	scheduleName: string;
	operatingDaySchedules: Array<TPOIOperatingDaySchedule>;
};

/**
 * have not added every single type,
 * please add more if required.
 */
export type TPoi = {
	id: number;
	name: string;
	type: string;
	subType?: string;
	operatingSchedules: Array<TPOIOperatingSchedule>;
};

// THUNK

export type TPOIThunkParams = {
	poiId?: number;
	tourgroupId?: number;
	collectionId?: number;
	content?: boolean;
	location?: boolean;
	operatingSchedules?: boolean;
};

export type TBatchPOIThunkParams = {
	poiIds: number[];
	content?: boolean;
	location?: boolean;
	operatingSchedules?: boolean;
};

// ACTION

type TPOIActionBaseParam = Pick<
	TPOIThunkParams,
	'content' | 'location' | 'operatingSchedules'
> & {
	language: string;
};

export type TPOIActionParam = TPOIActionBaseParam & {
	id: number;
};
export type TPOIBatchActionParam = TPOIActionBaseParam & {
	ids: number[];
};
export type TPOIActionTGIDParam = TPOIActionBaseParam & {
	tgid: number;
};
export type TPOIActionCollectionParam = TPOIActionBaseParam & {
	collectionId: number;
};

export type TPOIResponseByCollectionId = {
	collectionId: number;
	pois: Array<TPoi>;
};

export type TPOIResponseByTourGroupId = {
	tourGroupId: number;
	pois: Array<TPoi>;
};

export type TPOIResponseById = {
	poi: TPoi;
};

export type TBatchPOIResponse = {
	pois: Array<TPoi>;
};
// REDUCER

export type TReduxState = {
	byId: Record<number, TPoi>;
	byCollectionId: Record<number, Array<number>>;
	byTgId: Record<number, Array<number>>;
	isFetching: {
		byId: Record<number, boolean>;
		byCollectionId: Record<number, boolean>;
		byTgId: Record<number, boolean>;
	};
};
