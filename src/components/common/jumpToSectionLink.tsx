import React from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { scroller } from 'react-scroll';

import Link from '@headout/aer/src/atoms/Link';

const JumpToSectionLink = ({ title, to, size = 1 }: any) => {
	return (
		<Link
			size={`${size}`}
			color='grey'
			tailwind='underline'
			onClick={() => {
				scroller.scrollTo(to, {
					duration: 800,
					offset: -150,
					smooth: 'easeInOutQuart',
				});
			}}
		>
			{title}
		</Link>
	);
};

export default JumpToSectionLink;
