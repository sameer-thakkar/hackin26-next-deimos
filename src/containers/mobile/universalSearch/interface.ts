export type TProps = {
	visible: boolean;
	onClose: () => void;
};

export type TReduxStateProps = {
	currentCity?: { displayName: string; cityCode: string; name: string };
	lang: string;
	collectionsMap: Array<Object>;
	collectionIds: Array<string>;
	activeModal: string;
	currentPage: string;
	citiesMap?: Record<string, any>;
};
