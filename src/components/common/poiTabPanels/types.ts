import type { TPoiData } from 'Components/desktop/operatingHoursTable/type';

export type TAmenities = {
	label: string;
	description: string | null;
	customDescription: string | null;
};
export type TAmenitiesPanelProps = {
	data: TAmenities[];
	variant: 'purps' | 'blue';
	isActive?: boolean;
	isPopupItem?: boolean;
};
export type TAmenitiesCardProps = {
	iconUrl: string;
	label: string;
	variant: 'purps' | 'blue';
	description: string | null;
	onClickMore?: () => void;
	isActive: boolean;
	isPopupItem?: boolean;
};
export type TEntrances = {
	name: string;
	description: string;
	imageUrl?: string;
};
export type TRestrictions = {
	label: string;
	description: string | null;
	customDescription: string | null;
};
export type TRestrictionsPanelProps = {
	data: TRestrictions[];
	heading?: string;
};
export type TTimingsPanelProps = {
	description?: string;
	data?: TPoiData;
};
