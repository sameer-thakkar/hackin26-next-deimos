import React from 'react';
import styled from 'styled-components';
import sliceHandler from './sliceHandler';
import PropTypes from 'prop-types';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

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
				<StyledTabContent
					key={index}
					isActive={isActive}
					className='tab-item-amp'
				>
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
