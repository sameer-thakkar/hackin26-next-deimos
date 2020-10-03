import React from 'react';
import PropTypes from 'prop-types';
import Rating from './rating';
import { getFirstName } from 'Utils/stringUtils';
import LazyImage from './lazyImage';
import { strings } from 'Constants/strings';
import LSpan from './localizedTags/localizedSpan';
import LP from './localizedTags/localizedParagraph';

class ReviewCard extends React.PureComponent {
	static propTypes = {
		nonCustomerName: PropTypes.string.isRequired,
		rating: PropTypes.number.isRequired,
		title: PropTypes.string.isRequired,
		content: PropTypes.string.isRequired,
		reviewerImageUrl: PropTypes.string,
		reviewTime: PropTypes.number,
		onReadMoreClick: PropTypes.func.isRequired,
		className: PropTypes.string,
	};

	static defaultProps = {
		className: '',
	};

	onReadMoreClick = () => {
		this.props.onReadMoreClick();
	};

	getFirstName() {
		return getFirstName(this.props.nonCustomerName);
	}

	isContentOverflowing() {
		// trivial length check for now. Should come up with somehthing more concrete
		return this.props.content.length > 70;
	}

	componentName = 'review-card';

	render() {
		const {
			className,
			nonCustomerName,
			reviewerImageUrl,
			rating,
			title,
			content,
		} = this.props;
		return (
			<div className={`review-card ${className}`.trim()}>
				<div className='review-card-left'>
					<LazyImage
						className='reviewer-image'
						alt={nonCustomerName}
						url={reviewerImageUrl}
						width={45}
						height={45}
					/>
					<span className='reviewer-name'>{this.getFirstName()}</span>
				</div>
				<div className='review-card-right'>
					<Rating value={rating} />
					<LSpan className='review-title'>{title}</LSpan>
					<LP className='review-content'>{content}</LP>
					{this.isContentOverflowing() ? (
						<LSpan
							className='review-read-more'
							onClick={this.onReadMoreClick}
						>
							{strings.REFERRAL_PAGE.REVIEW_CARD.READ_MORE}
						</LSpan>
					) : null}
				</div>
			</div>
		);
	}
}

export default ReviewCard;
