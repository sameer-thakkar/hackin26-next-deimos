import PropTypes from 'prop-types';
import RichContent from './richContent';
import colors from 'Static/typography/colors';
import styled from 'styled-components';

const Content = styled.div`
	${({ asCard }) =>
		asCard
			? `
          padding: 3em;
					border: 1px solid ${colors.GREY.E2};
					@media(max-width: 768px) {
						padding: 2em;
					}
        `
			: ``}
`;

const Wrapper = styled.div`
	display: grid;
	grid-row-gap: 3.2em;
	@media (max-width: 768px) {
		grid-row-gap: 2em;
	}
`;

const RichTextBox = ({ items }) => {
	return (
		<Wrapper>
			{items.map((block, index) => (
				<Content key={index} asCard={block.as_card}>
					<RichContent render={block.text} />
				</Content>
			))}
		</Wrapper>
	);
};

RichTextBox.propTypes = {
	items: PropTypes.array,
};

export default RichTextBox;
