import React from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import ArrowButton from './arrowButton';

const ArrowButtonListWrapper = styled.div`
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
		top: 10em;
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
		top: 13.2em;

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
};

// @ts-expect-error TS(2339): Property 'isCardsArrowsRequired' does not exist on... Remove this comment to see the full error message
const ArrowButtonList = ({ children, onNext, onPrev, flatArrows, isCollectionCarousel, hidePrev, hideNext, isCardsArrowsRequired = true, icon = null, }: Props) => (
	<ArrowButtonListWrapper className='arrow-button-list-wrapper'>

		<Conditional if={isCardsArrowsRequired && !hidePrev}>
			<ArrowButtonWrapper
				className={`arrow-button-wrapper prev-button-wrapper ${
					isCollectionCarousel ? 'adjust-top' : ''
				}`}
				onClick={onPrev}
			>
				<ArrowButton
// @ts-expect-error TS(2322): Type '{ icon: any; className: string; flatArrows: ... Remove this comment to see the full error message
					icon={icon}
					className='prev-button'
					flatArrows={flatArrows}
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
// @ts-expect-error TS(2322): Type '{ icon: any; className: string; flatArrows: ... Remove this comment to see the full error message
					icon={icon}
					className='next-button'
					flatArrows={flatArrows}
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
