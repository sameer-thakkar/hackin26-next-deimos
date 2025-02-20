export type TButtonCardProps = {
	dataQAMarker?: string;
	children: React.ReactNode;
	label: string;
	subtext: string;
	showDivider?: boolean;
	isClickable?: boolean;
	onClick?: () => void;
};
