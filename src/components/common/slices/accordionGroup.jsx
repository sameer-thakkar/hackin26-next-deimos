import PropTypes from 'prop-types';
import RichContent, { TitleTextCombo } from './richContent';
import Accordion from './accordion';
import styled from 'styled-components';
import Conditional from '../conditional';

const Wrapper = styled.div`
	width: 100%;
`;

const AccordionGroup = ({ accordions, heading, useSchema }) => {
	return (
		<Wrapper
			{...(useSchema && {
				itemType: 'https://schema.org/FAQPage',
				itemScope: true,
			})}
		>
			<Conditional if={heading}>
				<TitleTextCombo>
					<h2>{heading}</h2>
				</TitleTextCombo>
			</Conditional>
			{accordions.map((accordion, index) => {
				const content = <RichContent render={accordion.content} />;
				return (
					<Accordion
						key={index}
						content={content}
						isOpenOverride={index == 0}
						heading={accordion.heading}
						useSchema={useSchema}
					/>
				);
			})}
		</Wrapper>
	);
};

AccordionGroup.propTypes = {
	accordions: PropTypes.array,
	heading: PropTypes.string,
};

export default AccordionGroup;
