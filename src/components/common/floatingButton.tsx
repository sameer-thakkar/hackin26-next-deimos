/* Node Dependencies */
import React from 'react';
import withAmp from 'HOC/withAmp';

interface Props {
	clickCallback?: any;
	amp?: boolean;
	className?: string;
	children?: any;
	ampClickUrl?: string;
}

const FloatingButton = (props: Props) => {
	const { amp, ampClickUrl, className, children, clickCallback } = props;
	const clickEvent = () => {
		if (clickCallback) clickCallback();
	};
	const fab = (
		<div className={`core-fab ${className}`} onClick={clickEvent}>
			{children}
		</div>
	);
	if (amp) {
		return (
			<a className='block' href={ampClickUrl}>
				{fab}
			</a>
		);
	}
	return fab;
};

FloatingButton.defaultProps = {
	className: '',
};

// @ts-ignore
export default withAmp(FloatingButton);
