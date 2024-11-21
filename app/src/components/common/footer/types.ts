export type TProps = {
	languageParam: string;
};

export type FooterLink = {
	href: string;
	label: string;
	prefetch?: boolean;
	rel?: string;
	as?: string;
	icon?: JSX.Element;
	onClick?: (...args: any) => void;
};
