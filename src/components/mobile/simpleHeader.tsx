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

const IconWrapper = styled.div`
	width: 3.125rem;
	padding: 1rem;

	svg {
		height: 100%;
		width: 100%;
	}
`;

type Props = {
	text?: string;
	icon?: string;
	onIconClick?: (...args: any[]) => any;
	className?: string;
};

const SimpleHeader = ({ text, icon, onIconClick, className }: Props) => (
	<HeaderWrapper className={` ${className ? className.toString() : ''}`}>
		<TextWrapper>{text}</TextWrapper>
		{icon ? (
			<IconWrapper onClick={onIconClick}>
				<svg xmlns='http://www.w3.org/2000/svg' version='1.1'>
					<use xlinkHref={`/static/svg/${icon}`} />
				</svg>
			</IconWrapper>
		) : null}
	</HeaderWrapper>
);

export default SimpleHeader;
