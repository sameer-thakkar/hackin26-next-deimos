import React from 'react';

import { ChevronRightPurpleIcon } from 'Assets/svg/desktop/bookingPage';

import { ArrowContainer } from './styles';

interface IArrowProps {
	isDesktop: boolean;
	to: any;
	onClick?: () => void;
}

const ICON_DIMENSIONS = 16;
export const RightArrow: React.FC<IArrowProps> = ({ isDesktop, onClick }) => {
	if (!isDesktop) {
		return null;
	}

	return (
		<ArrowContainer onClick={onClick} className='right-container'>
			<ChevronRightPurpleIcon
				height={ICON_DIMENSIONS}
				width={ICON_DIMENSIONS}
				className='right-arrow'
			/>
		</ArrowContainer>
	);
};

export const LeftArrow: React.FC<IArrowProps> = ({ isDesktop, onClick }) => {
	if (!isDesktop) {
		return null;
	}

	return (
		<ArrowContainer onClick={onClick} className='left-container'>
			<ChevronRightPurpleIcon
				height={ICON_DIMENSIONS}
				width={ICON_DIMENSIONS}
				className='left-arrow'
			/>
		</ArrowContainer>
	);
};
