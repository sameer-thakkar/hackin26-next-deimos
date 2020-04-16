import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { fetchFaqs } from 'Thunks/faq';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import CollapsibleSection from 'Components/core/common/collapsibleSection';
import Button from 'Components/core/common/button';

class FaqSectionElements extends React.Component {
	static propTypes = {
		bookingId: PropTypes.number,
		categoryId: PropTypes.number,
		faqStore: PropTypes.object.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
	};

	state = {
		limit: 2,
		clip: true,
	};

	componentDidMount() {
		this.props.onMountDispatch();
	}

	getFaqs() {
		const { faqStore, categoryId } = this.props;
		const { limit, clip } = this.state;
		const { general: generalFaqs, byCategoryId } = faqStore;
		const faqs = byCategoryId.keySeq().contains(String(categoryId))
			? byCategoryId.get(String(categoryId)).concat(generalFaqs)
			: generalFaqs;
		const faqsToShow = clip ? faqs.slice(0, limit) : faqs;
		return (
			<div className='faqs-container'>
				{faqsToShow.map((faq, i) => {
					const { question, answerInHtml } = faq;
					return (
						<CollapsibleSection
							className='faq'
							sectionName={question}
							key={i}
							initiallyClosed
						>
							<DangerousHTML
								className='faq-answer'
								html={answerInHtml}
							/>
						</CollapsibleSection>
					);
				})}
				{faqs.length > 2 ? (
					<Button
						borderButton={true}
						primary={false}
						styleClassName='view-all-faqs-button'
						onClick={this.toggleClip}
					>
						{clip ? 'View All FAQs' : 'View Less'}
					</Button>
				) : null}
			</div>
		);
	}

	toggleClip = () => {
		this.setState({
			clip: !this.state.clip,
		});
	};

	render() {
		return (
			<div className='faq-section-wrapper'>
				<p className='sub-title'>Frequently asked questions</p>
				<div className='faqs-container'>{this.getFaqs()}</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { bookingId } = ownProps;
	const categoryId = state.getIn([
		'productStore',
		'byId',
		String(bookingId),
		'collection',
		'id',
	]);
	return {
		faqStore: state.get('faqStore'),
		categoryId,
	};
};

export const mapDispatchToProps = dispatch => ({
	onMountDispatch() {
		dispatch(fetchFaqs());
	},
});

const FaqSection = connect(
	mapStateToProps,
	mapDispatchToProps,
)(FaqSectionElements);
export default FaqSection;
