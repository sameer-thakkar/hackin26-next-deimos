import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

const Wrapper = styled.div`
	display: flex;
	overflow-x: auto;
	overflow-y: hidden;
	margin: 0 -16px;
	max-width: 100vw;
	padding: 0 16px;
`;

const Child = styled.div<{ minWidth: string; marginBottom: number }>`
	min-width: ${({ minWidth }) => (minWidth ? `${minWidth}` : `max-content`)};
	margin: 0px 10px ${({ marginBottom }) => marginBottom}px 0;
	padding-right: 10px;
`;

const OverflowScroll: React.FC<
	React.PropsWithChildren<{
		children: React.ReactNode[];
		minWidthChild?: string;
		marginBottom?: number;
	}>
> = ({ children, minWidthChild = null, marginBottom = 0 }) => {
	return (
		<Wrapper>
			{children.map((child, index) => (
				<Child
					key={index}
					// @ts-expect-error TS(2769): No overload matches this call.
					minWidth={minWidthChild}
					marginBottom={marginBottom}
				>
					{child}
				</Child>
			))}
		</Wrapper>
	);
};

export default OverflowScroll;
