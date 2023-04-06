import React, { ComponentPropsWithoutRef, useEffect, useRef } from 'react';
import styled, { css, keyframes } from 'styled-components';

import colors from 'Static/typography/colors';

interface Props {
	tabSize?: number;
	dotSize?: number;
	visibleCount?: number;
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
	position: relative;
	bottom: ${props => props.bottom}rem;
	left: 0;
	right: 0;
	width: max-content;
	display: flex;
	justify-content: center;
	flex-direction: ${props => (props.rtl ? 'row-reverse' : 'row')};
	position: absolute;
	margin: 0 auto;
	padding: 0;
	list-style: none;
`;
interface PaginatorButtonProps extends ComponentPropsWithoutRef<'li'> {
	isActive: boolean;
	dotSize: number;
	tabSize: number;
	activeIndex: number;
	currentIndex: number;
}
const progressAnimation = keyframes`
	0%{
		transform: translateX(-101%);
	}
	100%{
		transform: translateX(0%);
	}
`;
const PaginatorDot = styled.li<PaginatorButtonProps>`
	position: relative;
	overflow: hidden;
	transform: ${({ activeIndex, currentIndex, tabSize, dotSize }) =>
		`translateX(` +
		(currentIndex > activeIndex ? tabSize - dotSize : 0) +
		'rem)'};

	width: ${({ isActive, dotSize }) => (isActive ? dotSize : dotSize)}rem;
	height: ${({ dotSize }) => dotSize}rem;
	background-color: ${({ isActive }) =>
		isActive ? 'transparent' : `${colors.WHITE}80`};
	border-radius: ${({ dotSize }) => dotSize}rem;
	margin: 0 0.6rem 0 0;
	cursor: pointer;
	isolation: isolate;
`;
type ActiveTabProps = {
	tabSize: number;
	dotSize: number;
	activeIndex: number;
	activeSlideTimer?: number;
	edge: boolean;
};
const ActiveTab = styled.div<ActiveTabProps>`
	position: absolute;
	left: 0;
	top: 0;
	z-index: 10;
	overflow: hidden;
	width: ${({ tabSize }) => tabSize}rem;
	height: ${({ dotSize }) => dotSize}rem;
	background-color: ${({ activeSlideTimer }) =>
		colors.WHITE + (activeSlideTimer ? '80' : '')};
	border-radius: ${({ dotSize }) => dotSize}rem;
	cursor: pointer;
	isolation: isolate;
	transform: ${({ activeIndex, dotSize }) =>
		`translateX(${0 + activeIndex * (dotSize + 0.6)}rem)`};
	transition: transform ${({ edge }) => (edge ? '0ms' : '500ms')} linear;
	span {
		display: inline-flex;
		width: 100%;
		height: 100%;
		position: absolute;
		left: 0;
		top: 0;
		z-index: 10;
		transform: translateX(-101%);
		${({ activeSlideTimer }) =>
			activeSlideTimer &&
			css`
				animation: ${progressAnimation} ${activeSlideTimer}ms linear
					forwards;
			`}
		border-radius: ${({ dotSize }) => dotSize}rem;
		background-color: ${colors.WHITE};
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
	const prevIndex = useRef(activeIndex);
	useEffect(() => {
		prevIndex.current = activeIndex;
	}, [activeIndex]);

	if (totalCount <= 1) return null;
	return (
		<PaginatorWrapper bottom={bottom}>
			{[...Array(totalCount)].map((_, i) => {
				const isActive = i === activeIndex;

				return (
					<PaginatorDot
						dotSize={dotSize}
						tabSize={tabSize}
						isActive={isActive}
						activeIndex={activeIndex}
						currentIndex={i}
						key={i}
						data-num={i}
						data-active={isActive}
						onClick={() => onDotClick?.(i)}
					/>
				);
			})}
			<ActiveTab
				tabSize={tabSize}
				dotSize={dotSize}
				activeIndex={activeIndex}
				edge={
					(prevIndex.current === totalCount - 1 &&
						activeIndex === 0) ||
					(prevIndex.current === 0 && activeIndex === totalCount - 1)
				}
				activeSlideTimer={activeSlideTimer}
				aria-hidden={true}
			>
				<span aria-hidden={true} key={`active` + activeIndex} />
			</ActiveTab>
		</PaginatorWrapper>
	);
};
