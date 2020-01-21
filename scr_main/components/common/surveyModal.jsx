import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import EnvUtils from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';
import Modal from '../core/common/modal';
/* Utils */
import { markSurveyShown } from 'Utils/surveyUtils';
import ArrayUtils from 'Utils/arrayUtils';
/* Components */
import TextArea from '../core/common/textArea';

if (!EnvUtils.isServer()) {
	if (PlatformUtils.isDesktop()) {
		require('Less/desktop/survey-modal.less');
	} else {
		require('Less/mobile/survey-modal.less');
	}
}

class SurveyModal extends React.PureComponent {
	static propTypes = {
		surveyName: PropTypes.string.isRequired,
		onClose: PropTypes.func.isRequired,
		onSubmit: PropTypes.func.isRequired,
		isOpen: PropTypes.bool.isRequired,
		imageUrl: PropTypes.string,
		choiceList: PropTypes.array.isRequired,
		title: PropTypes.string.isRequired,
		subtitle: PropTypes.string,
	};

	constructor(props) {
		super(props);
		this.state = { selectedIndex: -1, additionalReason: '' };
	}

	componentDidMount() {
		this.optionList = this.randomizeOptions(this.props.choiceList);
	}

	componentDidUpdate() {
		if (
			this.props.isOpen &&
			this.isSubjectiveTypeOption(this.state.selectedIndex)
		) {
			document.getElementById('additional-reason').focus();
		}
	}

	onSubmit = () => {
		// TODO: Sent to analytics
		if (this.state.selectedIndex < 0) {
			return;
		} // No selection, do nothing.
		markSurveyShown(this.props.surveyName);
		this.props.onSubmit();
	};

	onAdditionalReasonChange = e => {
		this.setState({ additionalReason: e.target.value });
	};

	getRadioItem = (text, index) => {
		const isActive = index === this.state.selectedIndex;
		const onSelect = () => this.setState({ selectedIndex: index });
		return (
			<div className='option' key={index} onClick={onSelect}>
				<div className='horizontal-section'>
					<div className={`radio ${isActive ? 'highlighted' : ''}`}>
						<div className='radio-inside' />
					</div>
					<span className='text'>{text}</span>
				</div>
				{this.isSubjectiveTypeOption(index) && isActive ? (
					<TextArea
						className='additional-reason'
						id='additional-reason'
						label='Please tell us more ...'
						placeholder='Please tell us more ...'
						value={this.state.additionalReason}
						onChange={this.onAdditionalReasonChange}
					/>
				) : null}
			</div>
		);
	};

	isSubjectiveTypeOption = i => i === this.props.choiceList.length - 1;

	randomizeOptions = options => {
		const definiteOptions = options.slice(0, -1);
		const suffledDefiniteOptions = ArrayUtils.shuffleArray(definiteOptions);
		suffledDefiniteOptions.push(options[options.length - 1]); // Push descriptive option as last one
		return new List(suffledDefiniteOptions);
	};

	outsideClick = e => {
		if (
			e.target.className.trim() ===
			'core-modal-container survey-modal-container'
		) {
			this.close(e);
		}
	};

	close = e => {
		e.preventDefault();
		this.props.onClose();
		markSurveyShown(this.props.surveyName);
	};

	render() {
		const { isOpen, title, subtitle } = this.props;
		if (!isOpen) {
			return null;
		}
		return (
			<div className='survey-modal-container' onClick={this.outsideClick}>
				<Modal
					open={isOpen}
					contentClassName='survey-modal-content'
					containerClassName='survey-modal-container'
					onClick={this.outsideClick}
				>
					<div className='survey-modal-wrapper'>
						<span className='title'>{title}</span>
						<span className='subtitle'>{subtitle}</span>
						<div className='option-list'>
							{this.optionList
								.toArray()
								.map((option, index) =>
									this.getRadioItem(option, index),
								)}
						</div>
						<div className='submit-button' onClick={this.onSubmit}>
							Submit
						</div>
						<div className='survey-modal-exit' onClick={this.close}>
							×
						</div>
					</div>
				</Modal>
			</div>
		);
	}
}

export default SurveyModal;
