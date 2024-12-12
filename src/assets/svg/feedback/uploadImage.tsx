import React from 'react';

interface IUploadImageProps {
	height?: number;
	width?: number;
}
const UploadImage = ({ height, width }: IUploadImageProps) => (
	<svg
		width={height ?? 43}
		height={width ?? 42}
		viewBox='0 0 43 42'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<path
			d='M28.5 28L21.5 21L14.5 28'
			stroke='#888888'
			strokeWidth={2}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M21.5 21L21.5 36.75'
			stroke='#888888'
			strokeWidth={2}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M36.1825 32.1821C37.8894 31.2516 39.2377 29.7791 40.0148 27.9972C40.7919 26.2152 40.9534 24.2253 40.4739 22.3413C39.9944 20.4574 38.9011 18.7868 37.3667 17.5931C35.8323 16.3995 33.944 15.7509 32 15.7496H29.795C29.2653 13.7008 28.2781 11.7987 26.9074 10.1863C25.5368 8.574 23.8185 7.29334 21.8817 6.44067C19.9449 5.58799 17.84 5.18548 15.7252 5.2634C13.6105 5.34132 11.5409 5.89763 9.67208 6.89052C7.80327 7.88341 6.18387 9.28704 4.93561 10.9959C3.68735 12.7047 2.84273 14.6743 2.46524 16.7565C2.08774 18.8388 2.18721 20.9795 2.75615 23.0178C3.32508 25.0561 4.3487 26.9389 5.75002 28.5246'
			stroke='#888888'
			strokeWidth={2}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M28.5 28L21.5 21L14.5 28'
			stroke='#888888'
			strokeWidth={2}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
export default UploadImage;
