/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import RichContent from './richContent';

const Content = styled.div``;

const Wrapper = styled.div`
	display: grid;
	grid-row-gap: 2rem;
	@media (max-width: 768px) {
		grid-row-gap: 1.25rem;
	}
`;

type Props = {
	items?: any[];
};

// @ts-expect-error TS(2339): Property 'renderH2AsAccordion' does not exist on t... Remove this comment to see the full error message
const RichTextBox = ({ items, renderH2AsAccordion }: Props) => {
	return (
		<Wrapper>
			{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
			{items.map((block, index) => (
				<Content key={index}>
					<RichContent
						// @ts-expect-error TS(2322): Type '{ renderH2AsAccordion: any; render: any; }' ... Remove this comment to see the full error message
						renderH2AsAccordion={renderH2AsAccordion}
						render={block.text}
					/>
				</Content>
			))}
		</Wrapper>
	);
};

export default RichTextBox;
