import * as React from 'react';

export const ExploreSvg = (props: any) => {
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

export const AccountSvg = (props: any) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='21'
			height='20'
			fill='none'
			viewBox='0 0 21 20'
			{...props}
		>
			<path
				{...props}
				d='M17.166 17.5v-1.667a3.333 3.333 0 00-3.333-3.333H7.166a3.333 3.333 0 00-3.333 3.333V17.5'
			></path>
			<path
				stroke='#222'
				strokeLinejoin='round'
				d='M17.166 17.5v-1.667a3.333 3.333 0 00-3.333-3.333H7.166a3.333 3.333 0 00-3.333 3.333V17.5'
			></path>
			<path
				{...props}
				stroke='#222'
				strokeLinecap='round'
				strokeLinejoin='round'
				d='M10.5 9.167a3.333 3.333 0 100-6.667 3.333 3.333 0 000 6.667z'
			></path>
		</svg>
	);
};

export const CollectionsGridSvg = (props: any) => {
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
