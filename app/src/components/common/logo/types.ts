import type { ILayoutValue } from 'Components/common/image/interface';

export interface ILogoSection {
	clickUrl?: string;
	linkProps?: Record<string, any>;
	layout?: ILayoutValue;
	whitewash?: boolean;
	forceFullyWhitewash?: boolean;
	confirmationPageLogo?: boolean;
	host: string;
	shouldUnsetWidth?: boolean;
}
