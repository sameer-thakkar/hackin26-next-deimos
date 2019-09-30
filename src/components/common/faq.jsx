import React from 'react';
import PropTypes from 'prop-types';
import DangerousHTML from '../core/common/dangerousHTML';

class Faq extends React.Component {
	static propTypes = {
		question: PropTypes.string.isRequired,
		answerInHtml: PropTypes.string.isRequired,
	};

	shouldComponentUpdate(nextProps) {
		return (
			nextProps.question !== this.props.question &&
			nextProps.answerInHtml !== this.props.answerInHtml
		);
	}

	getAnswerInHtml() {
		return this.props.answerInHtml;
	}

	render() {
		return (
			<div className='faq-container'>
				<div className='question-container'>
					<div className='label-container'>Q.</div>
					<div className='question'>{this.props.question}</div>
				</div>
				<div className='answer-container'>
					<div className='label-container'>Q.</div>
					<DangerousHTML
						className='answer'
						html={this.getAnswerInHtml()}
					/>
				</div>
				<hr />
			</div>
		);
	}
}

export default Faq;
