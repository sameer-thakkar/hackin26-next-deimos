import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

const HeaderWrapper = styled.div`
	display: flex;
	height: 5em;
`;

const TextWrapper = styled.div`
	width: 100%;
	font-size: 1.3em;
	display: flex;
	align-items: center;
`;

const IconWrapper = styled.div`
	width: 5em;
	padding: 1.6em;

	svg {
		height: 100%;
		width: 100%;
	}
`;

const SimpleHeader = ({ text, icon, onIconClick, className }) => (
	<HeaderWrapper className={` ${className ? className.toString() : ''}`}>
		<TextWrapper>
			<span>{text}</span>
		</TextWrapper>
		{icon ? (
			<IconWrapper onClick={onIconClick}>
				<svg xmlns='http://www.w3.org/2000/svg' version='1.1'>
					<use xlinkHref={`/static/svg/${icon}`} />
				</svg>
			</IconWrapper>
		) : null}
	</HeaderWrapper>
);

SimpleHeader.propTypes = {
	text: PropTypes.string.isRequired,
	icon: PropTypes.string,
	onIconClick: PropTypes.func,
	className: PropTypes.string,
};

export default SimpleHeader;
