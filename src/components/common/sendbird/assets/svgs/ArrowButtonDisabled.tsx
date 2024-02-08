import * as React from 'react';

const ArrowButtonDisabled = (
	props: JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>,
) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width={40}
		height={40}
		viewBox='0 0 40 40'
		fill='none'
		{...props}
	>
		<g clipPath='url(#clip0_800_11562)'>
			<rect width={40} height={40} rx={8} fill='#F0F0F0' />
			<path
				d='M31.1056 20.0528C31.4741 20.237 31.4741 20.763 31.1056 20.9472L12.0451 30.4775C11.6517 30.6742 11.2142 30.3036 11.3436 29.8832L14.1855 20.6461C14.215 20.5503 14.215 20.4478 14.1855 20.352L11.3437 11.1169C11.2143 10.6964 11.6517 10.3259 12.0452 10.5226L31.1056 20.0528Z'
				fill='#C4C4C4'
			/>
			<path
				d='M22.2794 20.3013C22.5155 20.3286 22.5155 20.6714 22.2794 20.6987L12.9729 21.7733C12.8542 21.787 12.75 21.6942 12.75 21.5746L12.75 19.4254C12.75 19.3058 12.8542 19.213 12.9729 19.2267L22.2794 20.3013Z'
				fill='#F0F0F0'
			/>
		</g>
		<defs>
			<clipPath id='clip0_800_11562'>
				<rect width={40} height={40} rx={8} fill='white' />
			</clipPath>
		</defs>
	</svg>
);

export { ArrowButtonDisabled };
