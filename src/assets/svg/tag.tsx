import React from 'react';

export const Tag = (props: any) => {
	return (
		<svg
			viewBox='0 0 9 20'
			fill='none'
			{...props}
			xmlns='http://www.w3.org/2000/svg'
		>
			<path
				d='M4.82272 2.36403C5.5556 1.20363 6.83222 0.5 8.20467 0.5H9V19.5H8.20467C6.83222 19.5 5.5556 18.7964 4.82272 17.636L1.34903 12.136C0.524974 10.8312 0.524976 9.16879 1.34904 7.86403L4.82272 2.36403Z'
				fill={props.color}
			/>
		</svg>
	);
};
