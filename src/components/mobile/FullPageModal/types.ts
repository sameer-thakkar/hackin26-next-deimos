import type { SVGProps } from 'react';

export type TFullPageModal = {
	isOpen: boolean;
	onClose: () => void;
	children: React.ReactNode;
	BackgroundImage?: React.ComponentType<SVGProps<SVGSVGElement>>;
};
