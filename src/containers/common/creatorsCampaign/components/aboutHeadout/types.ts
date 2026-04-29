export type TAboutCard = {
	iconUrl: string;
	title: string;
	description: string;
};

export type TAboutCardProps = TAboutCard & {
	className?: string;
};
