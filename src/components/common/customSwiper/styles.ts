import { CSSProperties } from 'react';
import styled from 'styled-components';

import colors from 'Static/typography/colors';

import { TProps } from './interface';

export const Container = styled.div`
	position: relative;
	height: 100%;
	width: 100%;
	padding: 0;
`;

export const SlidesWrapper = styled.ul<Pick<TProps, 'rtl'> & CSSProperties>`
	height: 100%;
	width: 100%;
	padding: 0;
	list-style: none;
	display: flex;
	flex-direction: ${props => (props.rtl ? 'row-reverse' : 'row')};
	overflow-x: scroll;
	/* Enable Safari touch scrolling physics which is needed for scroll snap */
	-webkit-overflow-scrolling: touch;
	font-size: 0;
	white-space: nowrap;
	scroll-snap-type: x mandatory;
	scrollbar-width: none;
	scroll-behavior: smooth;

	border-radius: 1.2rem;

	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

export const Slide = styled.li`
	scroll-snap-align: start;
	scroll-snap-stop: always;
	min-width: 100%;
	transition: 1.5s all ease;
	display: flex;
	img {
		width: 100%;
		object-fit: cover;
	}
`;

export const PaginatorWrapper = styled.ul<Pick<TProps, 'rtl'>>`
	bottom: 3rem;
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

export const Paginator = styled.li<{ isActive: boolean }>`
	transition: transform 0.5s;
	opacity: 0.5;
	width: 0.75rem;
	height: 0.75rem;
	margin-right: 0.75rem;
	border-radius: 50%;
	background-color: ${colors.WHITE};
	${props => props.isActive && `opacity: 1;`}
`;
