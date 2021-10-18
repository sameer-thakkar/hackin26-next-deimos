import PropTypes from 'prop-types';
import RichContent from './richContent';
import colors from 'Static/typography/colors';
import styled from 'styled-components';

const Content = styled.div``;

const Wrapper = styled.div`
	display: grid;
	grid-row-gap: 3.2rem;
	@media (max-width: 768px) {
		grid-row-gap: 2rem;
	}
`;

const RichTextBox = ({ items, renderH2AsAccordion }) => {
	return (
		<Wrapper>
			{items.map((block, index) => (
				<Content key={index}>
					<RichContent
						renderH2AsAccordion={renderH2AsAccordion}
						render={block.text}
					/>
				</Content>
			))}
		</Wrapper>
	);
};

RichTextBox.propTypes = {
	items: PropTypes.array,
};

export default RichTextBox;
