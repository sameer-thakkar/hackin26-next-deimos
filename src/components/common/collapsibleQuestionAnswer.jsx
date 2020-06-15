/* Node Dependencies */
import React, { Component } from 'react';
import PropTypes from 'prop-types';

/* Components/Containers */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import Conditional from 'Components/core/common/conditional';
import LP from 'Components/core/common/localizedTags/localizedParagraph';

/* Utilities */
import ProductPageSVG from 'Static/svg/product-page.svg';
import EmbedSVG from 'Components/core/common/embedSVG';
import { openChat } from 'Utils/chatUtils';

/* Constants */
import { strings } from 'Constants/strings';

class CollapsibleQuestionAnswer extends Component {
	state = {
		isAnswerShown: false,
	};

	handleClick = () => {
		this.setState({
			isAnswerShown: !this.state.isAnswerShown,
		});
	};

	handleChatClick = () => {
		if (this.props.index === 'CHAT') {
			this.setState(
				{
					isAnswerShown: false,
				},
				() => openChat(),
			);
		}
	};

	render() {
		const { question, answer, isDesktop, index, isBulletPoint } = this.props;
		const { isAnswerShown } = this.state;
		const isChatRelatedQuestion = index === 'CHAT';
		return (
			<div
				className='collapsed-question-container'
				onClick={this.handleClick}
			>
				<div className='question-section'>
					<LSpan className='question-text'>{question}</LSpan>
					{isAnswerShown ? (
						<div className='minus-icon-container'>
							<EmbedSVG
								className='icon-svg'
								path={ProductPageSVG}
								symbolID='chevron-up'
							/>
						</div>
					) : (
						<div className='minus-icon-container'>
							<EmbedSVG
								className='icon-svg'
								path={ProductPageSVG}
								symbolID='chevron-down'
							/>
						</div>
					)}
				</div>
				<Conditional if={isAnswerShown}>
					<div className='answer-container'>
						<Conditional if={!isBulletPoint}>
							<LP className={`answer-text`}>{answer}</LP>
						</Conditional>
						<Conditional if={isBulletPoint}>
							<ul>
								{answer && Array.isArray(answer) &&answer.map(point => <li key={point}>{point}</li>)}
							</ul>
						</Conditional>
						<Conditional if={isChatRelatedQuestion}>
							<LSpan
								className={`answer-text ${
									isChatRelatedQuestion ? 'cyan-text' : ''
								}`}
								onClick={this.handleChatClick}
							>
								{strings.PURCHASE_AND_GIFT_CREDITS.CHAT_WITH_US}
							</LSpan>
						</Conditional>
					</div>
				</Conditional>
				<Conditional if={isDesktop}>
					<hr />
				</Conditional>
			</div>
		);
	}
}

CollapsibleQuestionAnswer.propTypes = {
	answer: PropTypes.string,
	question: PropTypes.string,
	isDesktop: PropTypes.bool,
	isBulletPoint: PropTypes.bool
};

export default CollapsibleQuestionAnswer;
