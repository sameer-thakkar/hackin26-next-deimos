import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import ArrowButton from './arrowButton';

const ListWrapper = styled.div`
	position: relative;
`;

const ButtonWrapper = styled.div`
	height: 4em;
	width: 4em;
	position: absolute;
	top: 10.4em;
	bottom: 100%;
	z-index: 5;
	transform: translateY(-50%);
	cursor: pointer;

	${({ arrowType }) =>
		arrowType === 'prev' ? 'left: -2em;' : 'right: -2em;'}

	${({ hideArrows }) => hideArrows && `display: none;`}
`;

const ButtonList = styled.div`
	width: calc(100% + 1.15em);
	height: 100%;
	overflow: hidden;
	margin: 0;
	transform: translateX(-1.15em);

	${props => props.flatArrows && 'width: calc(100% - 10em);'}
`;

const ArrowButtonList = ({
	children,
	onNext,
	onPrev,
	flatArrows,
	hideArrows,
}) => (
	<ListWrapper>
		<ButtonWrapper
			arrowType='prev'
			onClick={onPrev}
			hideArrows={hideArrows}
		>
			<ArrowButton className='prev-button' flatArrows={flatArrows} />
		</ButtonWrapper>
		<ButtonWrapper
			arrowType='next'
			onClick={onNext}
			hideArrows={hideArrows}
		>
			<ArrowButton className='next-button' flatArrows={flatArrows} />
		</ButtonWrapper>
		<ButtonList flatArrows={flatArrows}>{children}</ButtonList>
	</ListWrapper>
);

ArrowButtonList.propTypes = {
	children: PropTypes.node,
	onNext: PropTypes.func,
	onPrev: PropTypes.func,
	flatArrows: PropTypes.bool,
	hideArrows: PropTypes.bool,
};

export default ArrowButtonList;
