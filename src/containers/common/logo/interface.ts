import { ILayoutValue } from 'Components/common/image/interface';

export interface ILogoSection {
	clickUrl: string;
	linkProps?: Record<string, any>;
	layout?: ILayoutValue;
	whitewash?: boolean;
	forceFullyWhitewash?: boolean;
	confirmationPageLogo?: boolean;
	/**
	 * NOTE: Temporary animation over the headout logo for a limited time.
	 * Lottie package & animation to be removed post the holiday season.
	 */
	playHolidayAnimation?: boolean;
}

export interface IMapStateToProps {
	host: string;
	currentPage: string;
	logo: Record<string, any>;
}

export interface ILottieLogoSection {
	hideHeadoutLogo: () => void;
}
