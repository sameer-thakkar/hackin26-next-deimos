import { useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import colors from 'Static/typography/colors';

import Conditional from './conditional';

const LivePriceTooltipContainer = styled.div``;

const ExtraHoverArea = styled.div`
	height: 1.5rem;
	position: absolute;
	top: calc(100% - 1.5rem);
	left: 0;
	width: 100%;
`;

const TooltipContainer = styled.div`
	position: absolute;
	right: 0;
	top: 100%;
	z-index: 1;
	display: grid;
	row-gap: 0.5rem;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 0.5rem;
	background: ${colors.WHITE};
	padding: 0.75rem;
	width: 14.625rem;
`;

const IconTooltip = ({
	iconComponent: Icon,
	children,
}: {
	children: React.ReactNode;
	iconComponent: React.FunctionComponent<React.PropsWithChildren<unknown>>;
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
