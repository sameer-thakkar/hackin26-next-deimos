import React from 'react';
import PropTypes from 'prop-types';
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

const StyledTabContent = styled.div`
	display: ${({ isActive }) => (isActive ? 'block' : 'none')};
`;

const Tab = props => {
	const { slices, sliceProps } = props;
	const { isActive } = sliceProps;
	return (
		<StyledTabPanel>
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

Tab.propTypes = {
	title: PropTypes.string,
	slices: PropTypes.array,
	sliceProps: PropTypes.any,
};

export default Tab;
