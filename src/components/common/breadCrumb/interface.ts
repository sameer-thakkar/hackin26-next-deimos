import type { TBreadcrumbsProps } from '@headout/eevee';

export interface IBreadCrumbProps extends Omit<TBreadcrumbsProps, 'children'> {
	linkTexts: string[];
	linkUrls: string[];
	linkTypes?: string[];
	trackNavigationBreadcrumbsClick?: (type: string) => void;
	isMobile?: boolean;
}
