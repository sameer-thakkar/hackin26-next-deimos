import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

const StyledStatusText = styled.div<{ bgColor: string }>`
	width: max-content;
	display: flex;
	align-items: center;
	background: ${({ bgColor }) => bgColor};
	@media (max-width: 768px) {
		width: unset;
	}
`;

const Text = styled.div<{ textColor: string }>`
	color: ${({ textColor }) => textColor};
	font-weight: 500;
	font-size: 16px;
	line-height: 24px;
	@media (max-width: 768px) {
		font-size: 14px;
		width: calc(100% - 24px);
	}
`;

const Circle = styled.div<{ circleColor: string }>`
	border-radius: 50%;
	margin-right: 8px;
	width: 12px;
	height: 12px;
	background: ${({ circleColor }) => circleColor};
`;

const StatusText: React.FC<React.PropsWithChildren<{ text: string }>> = ({
	text,
}) => {
	let textColor = '#088943';
	let circleColor = '#15D676';
	let bgColor = '#15D676';
	switch (text.toLowerCase().split(' ').join('_')) {
		case 'partial_restrictions':
			textColor = '#DB8708';
			circleColor = '#FFBC00';
			bgColor = '#FFF8EF';
			break;
		case 'no_restrictions':
			textColor = '#088943';
			circleColor = '#15D676';
			bgColor = '#F2FDEB';
			break;
		case 'complete_restrictions':
			textColor = '#D60404';
			circleColor = '#EF4C4C';
			bgColor = '#FFF2F8';
			break;
		default:
			break;
	}

	return (
		<StyledStatusText bgColor={bgColor}>
			<Circle circleColor={circleColor} />
			<Text textColor={textColor}>{text}</Text>
		</StyledStatusText>
	);
};

export default StatusText;
