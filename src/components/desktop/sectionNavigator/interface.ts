export type SectionNavigatorProps = {
	sections: SectionNavigatorItem[];
	topOffset: number;
	isVisible?: boolean;
	sectionTabEventConfig: {
		eventName: string;
		additionalProperties?: object;
	};
};

export type SectionNavigatorItem = {
	label: string;
	sectionId: string;
};

export type SectionActiveHighlightMeta = {
	left: string;
	width: string;
};
