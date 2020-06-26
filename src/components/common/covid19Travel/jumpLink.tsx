import React from 'react';
import { scroller } from 'react-scroll';

const JumpLink: React.FC<{ to: string }> = ({ to, children }) => {
	return (
		<div
			onClick={() => {
				scroller.scrollTo(to, {
					duration: 1200,
					offset: -150,
					smooth: 'easeInOutQuart',
				});
			}}
		>
			{children}
		</div>
	);
};

export default JumpLink;
