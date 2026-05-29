export type TLanguage = {
	code: string;
	name: string;
	displayName: string;
};

export type TLanguageStoreState = {
	code: string;
	isFetching: boolean;
	languages: TLanguage[];
	localizedContentLanguageCode: string;
};
