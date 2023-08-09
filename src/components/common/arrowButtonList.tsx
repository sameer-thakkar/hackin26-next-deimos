import React from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import ArrowButton from './arrowButton';

const ArrowButtonListWrapper = styled.div<{ $top: string }>`
	position: relative;

	.arrow-button-list {
		width: calc(100% + 1.15em);
		height: 100%;
		overflow: hidden;
		margin: 0;
		transform: translateX(-1.15em);

		&.flat-arrows {
			width: 'calc(100% - 10em)';
		}
	}

	.prev-button-wrapper,
	.next-button-wrapper {
		height: 3.6em;
		position: absolute;
		top: ${({ $top }) => $top};
		bottom: 100%;
		cursor: pointer;
		z-index: 5;
		transform: translateY(-50%);
	}

	.prev-button-wrapper {
		left: -2em;
	}

	.next-button-wrapper {
		right: -2em;
	}

	.adjust-top {
		top: 13.8rem;

		.arrow-button {
			margin-top: -2em;
		}
	}
`;

const ArrowButtonWrapper = styled.div`
	position: relative;
	height: 100%;
	width: 3.6em;
	z-index: 10;
`;

type Props = {
	children?: React.ReactNode;
	hidePrev?: boolean;
	hideNext?: boolean;
	onPrev?: (...args: any[]) => any;
	isCollectionCarousel?: boolean;
	isSubCategoryCarousel?: boolean;
	onNext?: (...args: any[]) => any;
	flatArrows?: boolean;
	isCardsArrowsRequired?: boolean;
	icon?: any;
	top?: string;
};

const ArrowButtonList = ({
	children,
	onNext,
	onPrev,
	flatArrows,
	isCollectionCarousel,
	hidePrev,
	hideNext,
	isCardsArrowsRequired = true,
	icon = null,
	top = '10rem',
}: Props) => (
	<ArrowButtonListWrapper $top={top} className='arrow-button-list-wrapper'>
		<Conditional if={isCardsArrowsRequired && !hidePrev}>
			<ArrowButtonWrapper
				className={`arrow-button-wrapper prev-button-wrapper ${
					isCollectionCarousel ? 'adjust-top' : ''
				}`}
				onClick={onPrev}
			>
				<ArrowButton
					icon={icon}
					className='prev-button'
					flatArrows={flatArrows}
					aria={{
						label: 'Previous',
					}}
				/>
			</ArrowButtonWrapper>
		</Conditional>

		<Conditional if={isCardsArrowsRequired && !hideNext}>
			<ArrowButtonWrapper
				className={`arrow-button-wrapper next-button-wrapper ${
					isCollectionCarousel ? 'adjust-top' : ''
				}`}
				onClick={onNext}
			>
				<ArrowButton
					icon={icon}
					className='next-button'
					flatArrows={flatArrows}
					aria={{
						label: 'Next',
					}}
				/>
			</ArrowButtonWrapper>
		</Conditional>

		<Conditional if={children}>
			<div
				className={`arrow-button-list ${
					flatArrows ? 'flat-arrows' : ''
				}`}
			>
				{children}
			</div>
		</Conditional>
	</ArrowButtonListWrapper>
);

export default ArrowButtonList;
