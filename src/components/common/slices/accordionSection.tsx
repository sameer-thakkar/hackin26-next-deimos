
import styled from 'styled-components';

import Accordion from './accordion';
import RichContent from './richContent';
import RichTextBox from './richTextBox';

const Wrapper = styled.div`
	width: 100%;
	display: grid;
	grid-row-gap: 3.2rem;
`;

type Props = {
    body?: any[];
    heading?: string;
};

// @ts-expect-error TS(2339): Property 'useSchema' does not exist on type 'Props... Remove this comment to see the full error message
const AccordionSection = ({ heading, body, useSchema, isAccordionPanelOpen = false, }: Props) => {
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

export default AccordionSection;
