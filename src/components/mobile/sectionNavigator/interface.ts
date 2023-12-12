export type SectionNavigatorProps = {
	sections: SectionNavigatorItem[];
	topOffset: number;
	onSectionClick?: (section: string) => void;
	onMenuToggle?: () => void;
};

export type SectionNavigatorItem = {
	label: string;
	sectionId: string;
};
