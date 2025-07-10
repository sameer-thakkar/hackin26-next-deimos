import type { SystemStyleObject } from '@headout/pixie/types';

import { SvgLoader } from 'Components/common/svgPageLoader';

export const BrandLoader = ({
	isLoading,
	children,
	className,
}: {
	isLoading: boolean;
	children?: React.ReactNode;
	className?: SystemStyleObject;
}) => {
	if (isLoading) return <SvgLoader className={className} />;
	return children;
};
