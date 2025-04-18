import type { SVGProps } from 'react';

export const HeartSVG = (props: SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='100%'
		height='100%'
		viewBox='0 0 97 87'
		fill='none'
		{...props}
	>
		<path
			fillRule='evenodd'
			clipRule='evenodd'
			d='M54.2091 78.8245C48.4982 82.5 48.2845 82.5 42.1718 78.6702C30.5232 71.4621 5.97289 53.8873 6.26482 34.8201C6.47783 19.9466 17.3118 8.04343 30.5161 8.2509C36.4395 8.34453 41.8662 10.8987 46.0086 14.9901C49.2233 17.9368 49.3757 17.9368 52.2434 15.0691C56.4978 11.0751 61.9321 8.68247 67.9159 8.78526C81.1203 8.99272 91.5851 21.1549 91.3721 36.0284C91.1407 55.1048 66.0817 71.903 54.2091 78.8245Z'
			fill='currentColor'
			stroke='#ffffff'
			strokeWidth={1}
			strokeLinejoin='round'
		/>
	</svg>
);
