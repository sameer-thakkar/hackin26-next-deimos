import * as React from 'react';

const ProceedArrowIcon = (
	props: JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>,
) => (
	<svg
		width={57}
		height={67}
		viewBox='0 0 57 67'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}
	>
		<path
			d='M1.57016 0.999082C18.017 6.8428 30.1617 12.0698 39.032 24.7572C49.7699 40.116 49.4499 46.8768 52.6515 56.3402C53.6744 59.3639 53.8069 62.4068 54.6532 65.4296C55.585 68.7577 55.8451 58.6384 55.8751 55.2378C55.8936 53.14 55.9121 51.0423 55.9306 48.9446'
			stroke='#888888'
			strokeWidth={1.5}
			strokeLinecap='round'
		/>
	</svg>
);

export { ProceedArrowIcon };
