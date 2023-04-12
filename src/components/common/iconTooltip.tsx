import { useState } from 'react';
import styled from 'styled-components';

import colors from 'Static/typography/colors';

import Conditional from './conditional';

const LivePriceTooltipContainer = styled.div``;

const ExtraHoverArea = styled.div`
	height: 2.4rem;
	position: absolute;
	top: calc(100% - 2.4rem);
	left: 0;
	width: 100%;
`;

const TooltipContainer = styled.div`
	position: absolute;
	right: 0;
	top: 100%;
	z-index: 1;
	display: grid;
	row-gap: 0.8rem;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 0.8rem;
	background: ${colors.WHITE};
	padding: 1.2rem;
	width: 23.4rem;
`;

const IconTooltip = ({
	iconComponent: Icon,
	children,
}: {
	children: React.ReactNode;
	iconComponent: React.FunctionComponent;
}) => {
	const [isTooltipVisible, setTooltipVisiblity] = useState(false);

	return (
		<LivePriceTooltipContainer
			onMouseEnter={() => setTooltipVisiblity(true)}
			onMouseLeave={() => setTooltipVisiblity(false)}
			onClick={() => setTooltipVisiblity(v => !v)}
		>
			<Icon />
			<Conditional if={isTooltipVisible}>
				<ExtraHoverArea />
				<TooltipContainer>{children}</TooltipContainer>
			</Conditional>
		</LivePriceTooltipContainer>
	);
};

export default IconTooltip;
