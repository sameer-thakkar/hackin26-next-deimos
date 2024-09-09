/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Accordion from './accordion';
import RichContent from './richContent';
import RichTextBox from './richTextBox';

const Wrapper = styled.div`
	width: 100%;
	display: grid;
	grid-row-gap: 2rem;
`;

type Props = {
	body?: any[];
	heading?: string;
	useSchema?: boolean;
	isAccordionPanelOpen?: boolean;
};

const AccordionSection = ({
	heading,
	body,
	useSchema,
	isAccordionPanelOpen = false,
}: Props) => {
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
