/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

const SVG = styled.svg`
	margin-top: -1px;
	margin-right: -4px;
	height: 1.625rem;
` as any;

export const DiscountTail = (props: React.SVGProps<SVGSVGElement>) => (
	<SVG
		xmlns='http://www.w3.org/2000/svg'
		width={23}
		viewBox='0 0 23 26'
		fill='none'
		{...props}
	>
		<path
			opacity='0.4'
			d='M2.5 1.50018L12.0114 0.999052L19.0141 25.0109L11.0139 25.0469L1.39376 25.0109L5.41344 20.0423L0.713253 16.9646L6.48739 12.4457L1.39376 8.40034L6.25897 7.20358L2.5 1.50018Z'
			fill='black'
		/>
		<path
			d='M4.00003 0.998535L6.95123 4.04802L3.3993 7.25424L6.08135 12.3248L2.22235 15.5444L5.18492 19.9925L1.03214 23.53L18.9998 24.999L20 25L14.5 1L4.00003 0.998535Z'
			fill='#15D676'
		/>
		<path d='M13 1H23V25H19L13 1Z' fill='#13BD68' />
	</SVG>
);
