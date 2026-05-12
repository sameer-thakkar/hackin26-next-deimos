import type { ILayoutValue } from 'Components/common/image/interface';

export interface ILogoSection {
	clickUrl?: string;
	linkProps?: Record<string, any>;
	layout?: ILayoutValue;
	whitewash?: boolean;
	forceFullyWhitewash?: boolean;
	opaqueBgOnWhitewash?: boolean;
	confirmationPageLogo?: boolean;
	resetCurrentCityOnClick?: boolean;
}

export interface IMapStateToProps {
	host: string;
	currentPage: string;
	logo: Record<string, any>;
}
