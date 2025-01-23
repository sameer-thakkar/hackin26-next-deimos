import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

const HeaderWrapper = styled.div`
	display: flex;
	align-items: center;
	height: 3.125rem;
`;

const TextWrapper = styled.div`
	width: 100%;
	display: flex;
	align-items: center;
`;

type Props = {
	text?: string;
	icon?: string;
	onIconClick?: (...args: any[]) => any;
	className?: string;
};

const SimpleHeader = ({ text, className }: Props) => (
	<HeaderWrapper className={` ${className ? className.toString() : ''}`}>
		<TextWrapper>{text}</TextWrapper>
	</HeaderWrapper>
);

export default SimpleHeader;
