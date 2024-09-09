import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

interface Props {
	clickCallback?: any;
	className?: string;
	children?: any;
}

const CoreFab = styled.div`
	bottom: 5.625rem;
	display: flex;
	flex-direction: row;
	left: 50%;
	position: fixed;
	text-align: center;
	transform: translateX(-50%);
`;

const FloatingButton = (props: Props) => {
	const { className, children, clickCallback } = props;
	const clickEvent = () => {
		if (clickCallback) clickCallback();
	};
	return (
		<CoreFab className={`core-fab ${className}`} onClick={clickEvent}>
			{children}
		</CoreFab>
	);
};

FloatingButton.defaultProps = {
	className: '',
};

export default FloatingButton;
