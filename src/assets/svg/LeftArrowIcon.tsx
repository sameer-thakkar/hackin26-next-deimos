import type { SVGProps } from 'react';

export const LeftArrowIcon = (props: SVGProps<SVGSVGElement>) => {
	return (
		<svg
			width='24'
			height='24'
			viewBox='0 0 24 24'
			fill='none'
			{...props}
			xmlns='http://www.w3.org/2000/svg'
		>
			<path
				d='M19 12H5'
				stroke={props.stroke || '#222222'}
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M12 19L5 12L12 5'
				stroke={props.stroke || '#222222'}
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};
