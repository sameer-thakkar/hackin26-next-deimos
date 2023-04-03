import React, { ComponentPropsWithoutRef } from 'react';
import styled, { css, keyframes } from 'styled-components';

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
	activeSlideTimer?: number;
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
	activeSlideTimer?: number;
}

const progressAnimation = keyframes`
	0%{
		transform: translateX(-100%);
	}
	100%{
		transform: translateX(0%);
	}
`;

const PaginatorDotRectangle = styled.li<PaginatorButtonProps>`
	position: relative;
	overflow: hidden;
	transition: transform 0.5s;
	width: ${({ isActive, dotSize, tabSize }) =>
		isActive ? tabSize : dotSize}rem;
	height: ${({ dotSize }) => dotSize}rem;
	background-color: ${colors.WHITE}80;
	transition: width 0.5s ease;
	border-radius: ${({ dotSize }) => dotSize}rem;
	margin: 0 0.3rem;
	cursor: pointer;
	${({ activeSlideTimer, isActive }) =>
		activeSlideTimer && isActive && progressBar}
`;

const progressBar = css<PaginatorButtonProps>`
	&::before {
		content: '';
		display: inline-block;
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		background-color: ${colors.WHITE};
		border-radius: ${({ dotSize }) => dotSize}rem;
		z-index: 10;
		opacity: 1;
		animation: ${progressAnimation}
			${({ activeSlideTimer }) => activeSlideTimer}ms linear forwards;
	}
`;

export const Paginator = ({
	tabSize = 3.6,
	dotSize = 8,
	totalCount,
	activeIndex,
	onDotClick,
	bottom = 3,
	activeSlideTimer,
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
							data-active={isActive}
							onClick={() => onDotClick?.(i)}
							activeSlideTimer={activeSlideTimer}
						/>
					</>
				);
			})}
		</PaginatorWrapper>
	);
};
