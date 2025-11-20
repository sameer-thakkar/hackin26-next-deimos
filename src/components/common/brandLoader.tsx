import type { SystemStyleObject } from '@headout/pixie/types';

import { SvgLoader } from 'Components/common/svgPageLoader';

export const BrandLoader = ({
	isLoading,
	children,
	className,
	zIndex = 1001, // select screen bottom bar is 1000
}: {
	isLoading: boolean;
	children?: React.ReactNode;
	className?: SystemStyleObject;
	zIndex?: number;
}) => {
	if (isLoading) return <SvgLoader className={className} zIndex={zIndex} />;
	return children;
};
