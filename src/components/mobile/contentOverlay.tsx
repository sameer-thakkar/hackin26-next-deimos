import React from 'react';

type Props = {
    children?: any;
    visible?: boolean;
};

const ContentOverlay = ({ children, visible }: Props) =>
	visible ? (
		<div key={1} className='overlay-container'>
			{children}
		</div>
	) : null;

export default ContentOverlay;
