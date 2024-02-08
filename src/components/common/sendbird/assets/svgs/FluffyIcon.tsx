import * as React from 'react';

const FluffyIcon = (
	props: JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>,
) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width={60}
		height={60}
		viewBox='0 0 60 60'
		fill='none'
		{...props}
	>
		<circle cx={30} cy={30} r={30} fill='url(#paint0_linear_1580_11833)' />
		<defs>
			<linearGradient
				id='paint0_linear_1580_11833'
				x1={8.7555e-7}
				y1={13.2857}
				x2={53.5714}
				y2={48.8571}
				gradientUnits='userSpaceOnUse'
			>
				<stop stopColor='#5A01B4' />
				<stop offset={0.576353} stopColor='#8000FF' />
			</linearGradient>
		</defs>
	</svg>
);

export { FluffyIcon };
