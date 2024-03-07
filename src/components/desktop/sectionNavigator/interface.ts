export type SectionNavigatorProps = {
	sections: SectionNavigatorItem[];
	topOffset: number;
	isVisible?: boolean;
	isRedesignedVariant?: boolean;
	sectionTabEventConfig: {
		eventName: string;
		additionalProperties?: object;
	};
	onTabSelection?: (activeTab: string) => void;
};

export type SectionNavigatorItem = {
	label: string;
	sectionId: string;
};

export type SectionActiveHighlightMeta = {
	left: string;
	width: string;
};
