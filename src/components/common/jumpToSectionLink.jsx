import React from 'react';
import { Link } from '@headout/aer';
import { scroller } from 'react-scroll';

const JumpToSectionLink = ({ title, to, size = 1 }) => {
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
