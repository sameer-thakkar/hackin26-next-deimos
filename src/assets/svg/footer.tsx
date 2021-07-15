import * as React from 'react';

export const HelpIconMobileSvg = props => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			viewBox='0 0 19.4 19.4'
			{...props}
		>
			<g id='help-circle' transform='translate(-1.5 -1.5)'>
				<circle
					id='Ellipse_8'
					fill='none'
					strokeLinecap='round'
					strokeLinejoin='round'
					cx={9}
					cy={9}
					r={9}
					strokeWidth={1}
					transform='translate(2 2)'
				/>
				<path
					fill='none'
					strokeLinecap='round'
					strokeLinejoin='round'
					d='M9.09,9a3,3,0,0,1,5.83,1c0,2-3,3-3,3'
					strokeWidth={1}
					transform='translate(-1.001 -0.714)'
				/>
				<line
					fill='none'
					strokeLinecap='round'
					strokeLinejoin='round'
					strokeWidth={2}
					transform='translate(11 15.5)'
				/>
			</g>
		</svg>
	);
};

export const MoreIconSvg = props => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			viewBox='0 0 19.422 14.816'
			{...props}
		>
			<g id='bar-chart' transform='rotate(90 9.211 9.711)'>
				<path
					id='Line_18'
					d='M0 0v18.422'
					fill='none'
					strokeLinecap='round'
					strokeLinejoin='round'
					transform='translate(6.908)'
				/>
				<path
					id='Line_19'
					d='M0 0v18.422'
					fill='none'
					strokeLinecap='round'
					strokeLinejoin='round'
				/>
				<path
					id='Line_20'
					d='M0 0v18.422'
					fill='none'
					strokeLinecap='round'
					strokeLinejoin='round'
					transform='translate(13.816)'
				/>
			</g>
		</svg>
	);
};

export const ExploreSvg = props => {
	return (
		<svg
			width='21'
			height='20'
			viewBox='0 0 21 20'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M10.4998 18.3334C15.1022 18.3334 18.8332 14.6024 18.8332 10C18.8332 5.39765 15.1022 1.66669 10.4998 1.66669C5.89746 1.66669 2.1665 5.39765 2.1665 10C2.1665 14.6024 5.89746 18.3334 10.4998 18.3334Z'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
				{...props}
			/>
			<path
				d='M14.033 6.46667L12.2663 11.7667L6.96631 13.5333L8.73298 8.23334L14.033 6.46667Z'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
				{...props}
				className={'compass'}
			/>
		</svg>
	);
};

export const CompassSvg = props => {
	return (
		<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' {...props}>
			<g>
				<path d='m9 0.0000034c-4.9657 0-9 4.0343-9 9 0 4.966 4.0343 9 9 9 4.966 0 9-4.034 9-9 0-4.9657-4.034-9-9-9zm0 0.81818c4.5235 0 8.1818 3.6583 8.1818 8.1818s-3.6583 8.1818-8.1818 8.1818-8.1818-3.6583-8.1818-8.1818 3.6583-8.1818 8.1818-8.1818zm4.6982 3.0618a0.40913 0.40913 0 0 0 -0.04474 0.00639 0.40913 0.40913 0 0 0 -0.14702 0.051136l-5.1132 2.8636a0.40914 0.40914 0 0 0 -0.0831 0.0576c-0.6792 0.2209-1.2196 0.7609-1.4446 1.4382a0.40913 0.40913 0 0 0 -0.063921 0.089489l-2.8637 5.1136a0.40913 0.40913 0 0 0 0.55611 0.55611l5.1136-2.8636a0.40913 0.40913 0 0 0 0.10866 -0.06392c0.6731-0.228 1.2071-0.767 1.4251-1.444a0.40914 0.40914 0 0 0 0.05753 -0.076704l2.863-5.1137a0.40913 0.40913 0 0 0 -0.364 -0.6136zm-1.061 1.4829-1.56 2.7806c-0.228-0.5524-0.668-0.9921-1.2205-1.2209l2.7805-1.5597zm-3.637 2.2053c0.79562 0 1.4318 0.6362 1.4318 1.4318 0 0.79562-0.6362 1.4318-1.4318 1.4318-0.79562 0-1.4318-0.6362-1.4318-1.4318 0-0.79562 0.6362-1.4318 1.4318-1.4318zm-2.0774 2.2883c0.22879 0.55232 0.66856 0.99209 1.2209 1.2209l-2.7806 1.56 1.5597-2.7805z' />
			</g>
		</svg>
	);
};

export const CitySvg = props => {
	return (
		<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' {...props}>
			<g>
				<path d='m17.714 14.111h-1.3105v-4.4994c0-0.17473-0.13105-0.30578-0.30578-0.30578h-1.9658v-4.2373c0-0.10921-0.04368-0.19658-0.13105-0.24026-0.08737-0.065525-0.17474-0.065525-0.28394-0.021842l-2.905 1.1795v-0.24026c0-1.3979-1.1358-2.5118-2.5118-2.5118-1.3979 0-2.5118 1.1358-2.5118 2.5118v1.3105h-0.80815c-0.17473 0-0.30578 0.13105-0.30578 0.30578v1.9876h-2.7521c-0.17473 0-0.30578 0.13105-0.30578 0.30578v4.4994h-1.3105c-0.17495 0-0.306 0.131-0.306 0.305 0 0.15289 0.13105 0.30578 0.30578 0.30578h17.386c0.17473 0 0.30578-0.13105 0.30578-0.30578 0.02184-0.21842-0.10921-0.34947-0.28394-0.34947zm-1.9002-4.1936v4.1936h-1.6818v-4.1936h1.6818zm-9.4362-4.1937c0-1.0702 0.87367-1.9221 1.9221-1.9221 1.0702 0 1.9221 0.87367 1.9221 1.9221v8.3872h-2.1405v-2.6429c0-0.15289-0.13105-0.30578-0.30578-0.30578h-0.32763v-3.8442c0-0.15289-0.13105-0.30578-0.30578-0.30578h-0.80815v-1.2887zm-4.1499 4.1936h2.4463v1.245h-0.32763c-0.17473 0-0.30578 0.13105-0.30578 0.30578v2.6429h-1.8347l0.021842-4.1936zm2.4026 4.1936v-2.3589h0.61157v-4.1281h1.6163v4.1281h0.63341v2.3589h-2.8613zm6.1812 0v-7.5136l2.7302-1.0921v8.6275h-2.7302z' />
			</g>
		</svg>
	);
};

export const AccountSvg = props => {
	return (
		<svg
			width='21'
			height='20'
			viewBox='0 0 21 20'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<g clipPath='url(#clip0)'>
				<path
					d='M17.1668 17.5V15.8333C17.1668 14.9493 16.8156 14.1014 16.1905 13.4763C15.5654 12.8512 14.7175 12.5 13.8335 12.5L7.16683 12.5C6.28277 12.5 5.43493 12.8512 4.80981 13.4763C4.18469 14.1014 3.8335 14.9493 3.8335 15.8333L3.8335 17.5'
					stroke='#666666'
					strokeLinecap='round'
					strokeLinejoin='round'
					{...props}
				/>
				<path
					d='M10.4998 9.16667C12.3408 9.16667 13.8332 7.67428 13.8332 5.83333C13.8332 3.99238 12.3408 2.5 10.4998 2.5C8.65889 2.5 7.1665 3.99238 7.1665 5.83333C7.1665 7.67428 8.65889 9.16667 10.4998 9.16667Z'
					stroke='#666666'
					strokeLinecap='round'
					strokeLinejoin='round'
					{...props}
				/>
			</g>
			<defs>
				<clipPath id='clip0'>
					<rect
						width='20'
						height='20'
						fill='white'
						transform='translate(0.5)'
						{...props}
					/>
				</clipPath>
			</defs>
		</svg>
	);
};

export const CollectionsGridSvg = props => {
	return (
		<svg
			width='21'
			height='20'
			viewBox='0 0 21 20'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M8.83333 2.5H3V8.33333H8.83333V2.5Z'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
				{...props}
			/>
			<path
				d='M18 2.5H12.1667V8.33333H18V2.5Z'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
				{...props}
			/>
			<path
				d='M18 11.6667H12.1667V17.5001H18V11.6667Z'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
				{...props}
			/>
			<path
				d='M8.83333 11.6667H3V17.5001H8.83333V11.6667Z'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
				{...props}
			/>
		</svg>
	);
};

export const SearchIconSvg = props => {
	return (
		<svg
			width='21'
			height='20'
			viewBox='0 0 21 20'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<path
				d='M9.66667 15.8333C13.3486 15.8333 16.3333 12.8486 16.3333 9.16667C16.3333 5.48477 13.3486 2.5 9.66667 2.5C5.98477 2.5 3 5.48477 3 9.16667C3 12.8486 5.98477 15.8333 9.66667 15.8333Z'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
				{...props}
			/>
			<path
				d='M18 17.5L14.375 13.875'
				stroke='#666666'
				strokeLinecap='round'
				strokeLinejoin='round'
				{...props}
			/>
		</svg>
	);
};
