export type SectionNavigatorProps = {
	sections: SectionNavigatorItem[];
	topOffset: number;
	isVisible?: boolean;
	sectionTabEventConfig: {
		eventName: string;
		additionalProperties?: object;
	};
	onTabSelection?: (activeTab: string) => void;
	resetElementRef?: React.RefObject<HTMLDivElement>;
};

export type SectionNavigatorItem = {
	label: string;
	sectionId: string;
	isNew?: boolean;
};

export type SectionActiveHighlightMeta = {
	left: string;
	width: string;
};
