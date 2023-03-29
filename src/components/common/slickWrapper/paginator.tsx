import React, { ComponentPropsWithoutRef } from 'react';
import styled from 'styled-components';

import colors from 'Static/typography/colors';

interface Props {
	tabSize?: number;
	dotSize?: number;
	visibleCount: number;
	totalCount: number;
	activeIndex: number;
	rtl?: boolean;
	isOverlay?: boolean;
	bottom?: number;
	currentIndexTime?: number;
	onDotClick?: (index: number) => void;
}

const PaginatorWrapper = styled.ul<Pick<Props, 'rtl' | 'isOverlay' | 'bottom'>>`
	bottom: ${props => props.bottom}rem;
	left: 0;
	right: 0;
	display: flex;
	justify-content: center;
	flex-direction: ${props => (props.rtl ? 'row-reverse' : 'row')};
	position: absolute;
	margin: 0;
	padding: 0;
	list-style: none;
`;
interface PaginatorButtonProps extends ComponentPropsWithoutRef<'li'> {
	isActive: boolean;
	dotSize: number;
	tabSize: number;
}
const PaginatorDotRectangle = styled.li<PaginatorButtonProps>`
	transition: transform 0.5s;
	width: ${({ isActive, dotSize, tabSize }) =>
		isActive ? tabSize : dotSize}rem;
	opacity: ${({ isActive }) => (isActive ? 1 : 0.5)};
	height: ${({ dotSize }) => dotSize}rem;
	background-color: ${colors.WHITE};
	transition: width 0.5s ease;
	border-radius: ${({ dotSize }) => dotSize}rem;
	margin: 0 0.3rem;
	cursor: pointer;
`;

export const Paginator = ({
	tabSize = 3.6,
	dotSize = 8,
	totalCount,
	activeIndex,
	onDotClick,
	bottom = 3,
}: Props) => {
	if (totalCount <= 1) return null;
	return (
		<PaginatorWrapper bottom={bottom}>
			{[...Array(totalCount)].map((_, i) => {
				const isActive = i === activeIndex;

				return (
					<>
						<PaginatorDotRectangle
							tabSize={tabSize}
							dotSize={dotSize}
							isActive={isActive}
							key={i}
							data-num={i}
							onClick={() => onDotClick?.(i)}
						/>
					</>
				);
			})}
		</PaginatorWrapper>
	);
};
