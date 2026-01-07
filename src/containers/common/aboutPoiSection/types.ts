export type TPersonaTag = {
	id: number;
	name: string;
	type: 'INTEREST' | 'GROUP';
};
export type TAboutPoi = {
	description: string;
	personaTags?: TPersonaTag[] | null;
	quickInfoPoints?: {
		[k: string]: any;
	};
	isPopupItem?: boolean;
	showHeading?: boolean;
	poiName?: string;
};
