export type THowItWorksProps = {
	step1?: string;
	step2?: string;
	step3?: string;
};

export type TStepItem = {
	Icon: React.ComponentType<{ width?: number; height?: number }>;
	step: string;
	title: string;
	description: string;
};
