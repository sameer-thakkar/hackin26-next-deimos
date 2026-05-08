export type SearchResultsByType = {
	cityResults: Array<Object>;
	productResults: Array<Object>;
	collectionResults: Array<Object>;
	categoryResults?: Array<Object>;
	subcategoryResults?: Array<Object>;
};

export type ComputeVisibleAnalyticsParams = SearchResultsByType & {
	query: string;
	maxResults: number;
};

export type ComputeVisibleAnalyticsResult = {
	entityRankRanges: Record<string, number[]>;
	visibleCounts: Record<string, number>;
};

export type SearchApiResultItem = {
	type: string;
	values: Array<Object>;
	experimentationInfo?: IExperimentationInfo;
};

export type TExperimentationInfoByType = Record<string, IExperimentationInfo>;
