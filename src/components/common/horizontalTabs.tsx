/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';

import CategoryTab from 'Components/common/categoryTab';

/* Styled Components */
const HorizontalTabSection = styled.div`
	display: flex;
	flex-wrap: wrap;
	width: 100%;
`;

interface Props {
	categories: Array<any>;
	className: string;
}

const HorizontalTabs = ({ categories, className }: Props) => (
	<HorizontalTabSection className={className}>
		{categories.map((category, index) => {
			const { name, isCategory, as, heading, id } = category;
			return (
				<CategoryTab
					key={index}
					categoryName={name}
					categoryUrl={as}
					categoryHeading={heading}
					shouldHighlightCategory={isCategory}
					entityId={id}
					isCategory={isCategory}
				/>
			);
		})}
	</HorizontalTabSection>
);

export default HorizontalTabs;
