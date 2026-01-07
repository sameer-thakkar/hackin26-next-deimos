import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import sliceHandler from './sliceHandler';

const StyledTabPanel = styled.div`
	position: relative;
	display: grid;
	grid-row-gap: 16px;
	font-family: ${fonts.GRAPHIK};
	line-height: 1.5;
	a {
		color: ${colors.PURPLE};
	}
	p {
		margin: 0;
	}
`;

const StyledTabContent = styled.div<{ isActive?: boolean }>`
	display: ${({ isActive }) => (isActive ? 'block' : 'none')};
`;

type Props = {
	title?: string;
	slices?: any[];
	sliceProps?: any;
};

const Tab = (props: Props) => {
	const { slices, sliceProps } = props;
	const { isActive } = sliceProps;

	return (
		<StyledTabPanel>
			{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
			{slices.map((slice, index) => (
				<StyledTabContent key={index} isActive={isActive}>
					{sliceHandler(slice, {
						index,
						isNested: true,
						...sliceProps,
					})}
				</StyledTabContent>
			))}
		</StyledTabPanel>
	);
};

export default Tab;
