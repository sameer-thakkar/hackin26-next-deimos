import React from 'react';

import Image from 'Components/common/image';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Rating from 'Components/common/rating';

import { getFirstName } from 'Utils/stringUtils';

import { strings } from 'Constants/strings';

type OwnProps = {
    nonCustomerName?: string;
    rating?: number;
    title?: string;
    content?: string;
    reviewerImageUrl?: string;
    reviewTime?: number;
    onReadMoreClick?: (...args: any[]) => any;
    className?: string;
};

type Props = OwnProps & typeof ReviewCard.defaultProps;

class ReviewCard extends React.PureComponent<Props> {

	static defaultProps = {
		className: '',
	};

	onReadMoreClick = () => {
// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onReadMoreClick();
	};

	getFirstName() {
		return getFirstName(this.props.nonCustomerName);
	}

	isContentOverflowing() {
		// trivial length check for now. Should come up with somehthing more concrete
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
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
					<Image
						className='reviewer-image'
// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
						alt={nonCustomerName}
// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
						src={reviewerImageUrl}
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
