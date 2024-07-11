import React from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { scroller } from 'react-scroll';

const JumpLink: React.FC<React.PropsWithChildren<{ to: string }>> = ({
	to,
	children,
}) => {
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
