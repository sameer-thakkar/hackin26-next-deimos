export type TCitySectionState = {
	citySections: TCitySections;
};

export type TCitySectionActions = {
	setCitySection: (cityCode: string, sections: TCitySection[]) => void;
	setSectionDataLoaded: (
		cityCode: string,
		id: string,
		dataLoaded: boolean,
	) => void;
	updateSectionMetaData: (
		cityCode: string,
		sectionType: string,
		metaData: Record<string, any>,
	) => void;
};

export type TCitySectionLoaders = {
	loadCitySections: (
		cityCode: string,
		lang: string,
		platform: 'MOBILE_WEB' | 'DESKTOP_WEB',
		currency?: string,
	) => Promise<void>;
};

export type TCitySectionsSlice = TCitySectionState &
	TCitySectionActions &
	TCitySectionLoaders;

export type TCitySections = {
	[cityCode: string]: TCitySection[];
};

export type TCitySection = {
	id: string;
	type: string;
	heading: string;
	endpoint: string;
	metaData?: Record<string, any>;
	dataLoaded?: boolean;
};
