/* Node Dependencies */
import React, { Component } from 'react';
import PropTypes from 'prop-types';

/* Components/Containers */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import ProductPageSVG from 'Static/svg/product-page.svg';
import EmbedSVG from 'Components/core/common/embedSVG';
import Conditional from 'Components/core/common/conditional';
import LP from 'Components/core/common/localizedTags/localizedParagraph';

class CollapsibleQuestionAnswer extends Component {
	state = {
		isAnswerShown: false,
	};

	handleClick = value => {
		this.setState({
			isAnswerShown: value,
		});
	};

	render() {
		const { question, answer } = this.props;
		const { isAnswerShown } = this.state;
		return (
			<div className='collapsed-question-container'>
				<div className='question-section'>
					<LSpan className='question-text'>{question}</LSpan>
					{isAnswerShown ? (
						<div
							className='minus-icon-container'
							onClick={() => this.handleClick(false)}
						>
							<EmbedSVG
								className='icon-svg'
								path={ProductPageSVG}
								symbolID='minus-icon'
							/>
						</div>
					) : (
						<div
							className='plus-icon-container'
							onClick={() => this.handleClick(true)}
						>
							<EmbedSVG
								className='icon-svg'
								path={ProductPageSVG}
								symbolID='plus-icon'
							/>
						</div>
					)}
				</div>
				<Conditional if={isAnswerShown}>
					<LP className='answer-text'>{answer}</LP>
				</Conditional>
			</div>
		);
	}
}

CollapsibleQuestionAnswer.propTypes = {
	answer: PropTypes.string,
	question: PropTypes.string,
};

export default CollapsibleQuestionAnswer;
