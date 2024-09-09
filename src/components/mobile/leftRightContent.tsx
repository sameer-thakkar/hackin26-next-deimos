/*
	This component is to align two childs left and right, don't add any styling here.
	-> It should occupy the full width of it's parent component.
	-> Child components will have space in between, both left and right aligned.
*/
import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

type Props = {
	left?: React.ReactNode;
	right?: React.ReactNode;
	className?: string;
};

const MainWrapper = styled.div`
	align-items: flex-end;
	display: flex;
	justify-content: space-between;
`;

const LeftRightContent = ({ left, right, className }: Props) => (
	<MainWrapper
		className={
			className ? `${className} left-right-content` : 'left-right-content'
		}
	>
		{left ? <div className='left-content'>{left}</div> : null}
		{right ? <div className='right-content'>{right}</div> : null}
	</MainWrapper>
);

export default LeftRightContent;
