import type { SVGProps } from 'react';
import React from 'react';

const BurgerMenu = (props: SVGProps<SVGSVGElement>) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='32'
			height='32'
			fill='none'
			viewBox='0 0 32 32'
			{...props}
		>
			<g fill='#fff' clipPath='url(#clip0_1791_52991)'>
				<path d='M6 7a1.5 1.5 0 011.5-1.5h21a1.5 1.5 0 010 3h-21A1.5 1.5 0 016 7zM8 16a1.5 1.5 0 011.5-1.5h19a1.5 1.5 0 010 3h-19A1.5 1.5 0 018 16zM6 25a1.5 1.5 0 011.5-1.5h21a1.5 1.5 0 010 3h-21A1.5 1.5 0 016 25z'></path>
				<circle cx='3' cy='7' r='1'></circle>
				<circle cx='3' cy='25' r='1'></circle>
				<path d='M2.742 13.438a.3.3 0 01.516 0l.653 1.105a.3.3 0 00.193.14l1.253.28a.3.3 0 01.16.491l-.85.962a.3.3 0 00-.074.227l.122 1.278a.3.3 0 01-.418.304l-1.178-.511a.3.3 0 00-.238 0l-1.178.51a.3.3 0 01-.418-.303l.122-1.278a.3.3 0 00-.074-.227l-.85-.962a.3.3 0 01.16-.492l1.253-.278a.3.3 0 00.193-.14l.653-1.106z'></path>
			</g>
			<defs>
				<clipPath id='clip0_1791_52991'>
					<path fill='#fff' d='M0 0H32V32H0z'></path>
				</clipPath>
			</defs>
		</svg>
	);
};

export default BurgerMenu;
