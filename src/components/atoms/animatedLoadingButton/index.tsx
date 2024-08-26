import React, { ButtonHTMLAttributes } from 'react';

import { COLORS } from '@headout/fresh-aer';

import LoadingDots from 'Components/common/loadingDots';

import { ButtonWrapper } from './styles';

interface ILoadingDotsProps {
	fill?: string;
	height?: number;
	width?: number;
	className?: string;
}

interface IAnimatedLoadingButton {
	isLoading: boolean;
	buttonText: string;
	onClick: () => void;
	padding?: string;
	border?: string;
	borderRadius?: string;
	backgroundColor?: string;
	color?: string;
	minWidth?: string;
	height?: string;
	textFontDetails?: string;
	buttonTextClassName?: string;
	loadingDotsProps?: ILoadingDotsProps;
}

const LOADING_DOTS_SVG_DIMENSIONS = {
	WIDTH: 39,
	HEIGHT: 20,
};

const DEFAULT_LOADING_DOTS_PROPS: ILoadingDotsProps = {
	fill: COLORS.BRAND_COLORS.PURPS,
	height: LOADING_DOTS_SVG_DIMENSIONS.HEIGHT,
	width: LOADING_DOTS_SVG_DIMENSIONS.WIDTH,
};

export const AnimatedLoadingButton: React.FC<
	IAnimatedLoadingButton
> = props => {
	const {
		isLoading,
		padding,
		border,
		borderRadius,
		backgroundColor,
		color,
		minWidth,
		height,
		buttonText,
		buttonTextClassName,
		loadingDotsProps = DEFAULT_LOADING_DOTS_PROPS,
		onClick,
	} = props;

	return (
		<ButtonWrapper
			isLoading={isLoading}
			height={height}
			minWidth={minWidth}
			borderRadius={borderRadius}
			border={border}
			color={color}
			padding={padding}
			backgroundColor={backgroundColor}
			onClick={onClick}
		>
			<LoadingDots
				{...loadingDotsProps}
				className={`loading-dots ${loadingDotsProps?.className ?? ''}`}
			/>
			<div className={`text ${buttonTextClassName ?? ''}`}>
				{buttonText}
			</div>
		</ButtonWrapper>
	);
};
