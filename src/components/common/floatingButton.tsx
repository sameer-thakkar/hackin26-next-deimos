/* Node Dependencies */
import React from 'react';

interface Props {
	clickCallback?: any;
	className?: string;
	children?: any;
}

const FloatingButton = (props: Props) => {
	const { className, children, clickCallback } = props;
	const clickEvent = () => {
		if (clickCallback) clickCallback();
	};
	return (
		<div className={`core-fab ${className}`} onClick={clickEvent}>
			{children}
		</div>
	);
};

FloatingButton.defaultProps = {
	className: '',
};

export default FloatingButton;
