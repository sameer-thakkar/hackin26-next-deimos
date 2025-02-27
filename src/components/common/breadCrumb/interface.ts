export interface IBreadCrumbProps {
	linkTexts: string[];
	linkUrls: string[];
	linkTitles?: string[];
	linkTypes?: string[];
	trackNavigationBreadcrumbsClick?: (type: string) => void;
	isProductPage?: boolean;
	isMobile?: boolean;
}

export interface IInnerTextOrLinkProps {
	index: number;
	onBreadcrumbClick: (index: number) => void;
	linkUrl?: string;
	size: number;
	chevronLimit: number;
	text: string;
	linkTitle?: string;
	underline?: boolean;
	isMobile?: boolean;
}

export interface IDropdownPosition {
	posX?: number;
	posY?: number;
}

export interface IDropDownProps extends IDropdownPosition {
	size: number;
	linkTexts: string[];
	linkUrls: string[];
	linkTitles?: string[];
	showMoreLinks: () => void;
}
