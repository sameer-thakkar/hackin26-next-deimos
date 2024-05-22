import { CSSProperties } from 'react';
import styled from 'styled-components';

import colors from 'Static/typography/colors';

import { SwiperProps } from './interface';

export const Container = styled.div`
	position: relative;
	height: 100%;
	width: 100%;
`;

export const SlidesWrapper = styled.div<
	Pick<SwiperProps, 'rtl'> &
		CSSProperties & {
			$enableSnapScrolling: boolean;
			$hasRoundedCorners: boolean;
		}
>`
	height: 100%;
	width: 100%;
	display: flex;
	flex-direction: ${props => (props.rtl ? 'row-reverse' : 'row')};
	overflow-x: scroll;
	/* Enable Safari touch scrolling physics which is needed for scroll snap */
	-webkit-overflow-scrolling: touch;
	white-space: nowrap;
	scrollbar-width: none;
	${({ $enableSnapScrolling }) =>
		$enableSnapScrolling && 'scroll-snap-type: x mandatory;'}

	${({ $hasRoundedCorners }) =>
		$hasRoundedCorners && 'overflow-y: hidden;  border-radius: 0.75rem;'}

	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

export const Slide = styled.div<
	Pick<
		SwiperProps,
		'slideGap' | 'transition' | 'slideWidth' | 'slidesToShow'
	> & {
		active: boolean;
		$enableSnapScrolling: boolean;
	}
>`
	${props =>
		props.$enableSnapScrolling
			? `
		scroll-snap-align: start;
		scroll-snap-stop: always;
	`
			: ''}
	${props => {
		let width =
			props.slideWidth ||
			Math.floor(100 / (props.slidesToShow || 1)) + '%';
		return {
			width,
			minWidth: width,
		};
	}}
	display: flex;
	&:not(:last-child) {
		${props => (props.slideGap ? `margin-right: ${props.slideGap};` : '')}
	}
	${props => {
		if (props.transition === 'fade-in') {
			return {
				top: 0,
				bottom: 0,
				right: 0,
				left: 0,
				position: 'absolute',
				opacity: props.active ? 1 : 0,
			};
		}

		return null;
	}}
	opacity: ${props =>
		props.transition === 'fade-in' && !props.active ? 0 : 1};

	& > :first-child {
		width: 100%;
	}
`;

export const PaginationDotsWrapper = styled.ul<
	Pick<SwiperProps, 'rtl' | 'paginationDotsPosX' | 'paginationDotsPosY'>
>`
	${props =>
		props.paginationDotsPosX
			? `left: ${props.paginationDotsPosX};`
			: `
		left: 0;
		right: 0;
	`}
	top: ${props => props.paginationDotsPosY || `calc(100% - 2.3438rem)`};
	display: flex;
	justify-content: center;
	flex-direction: ${props => (props.rtl ? 'row-reverse' : 'row')};
	position: absolute;
	margin: 0;
	padding: 0;
	list-style: none;
`;

export const PaginationDot = styled.li<{ isActive: boolean }>`
	transition: transform 0.5s;
	opacity: 0.5;
	width: 0.4688rem;
	height: 0.4688rem;
	margin-right: 0.4688rem;
	border-radius: 50%;
	background-color: ${colors.WHITE};
	${props => props.isActive && `opacity: 1;`}
`;
