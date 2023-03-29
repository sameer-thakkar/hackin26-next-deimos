import PropTypes from 'prop-types';
import styled from 'styled-components';

import Accordion from './accordion';
import RichContent from './richContent';
import RichTextBox from './richTextBox';

const Wrapper = styled.div`
	width: 100%;
	display: grid;
	grid-row-gap: 3.2rem;
`;

const AccordionSection = ({
	heading,
	body,
	useSchema,
	isAccordionPanelOpen = false,
}) => {
	return (
		<Wrapper>
			<Accordion
				content={<RichTextBox items={body} />}
				heading={<RichContent render={heading} />}
				useSchema={useSchema}
				isAccordionPanelOpen={isAccordionPanelOpen}
			/>
		</Wrapper>
	);
};

AccordionSection.propTypes = {
	body: PropTypes.array,
	heading: PropTypes.string,
};

export default AccordionSection;
