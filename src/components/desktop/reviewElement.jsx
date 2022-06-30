import React from 'react';
import Rating from 'Components/common/rating';
import ReviewElementBase from 'Components/common/reviewElement';
import Image from 'Components/common/image';
import { format } from 'Utils/dateUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';

export default class ReviewElement extends ReviewElementBase {
	getReviewTime = () => format(this.props.reviewTime, 'mmmm, yyyy');

	render() {
		return (
			<div className='review-element'>
				<div className='review-element-left'>
					<Image
						className='reviewer-image'
						alt={this.props.nonCustomerName}
						src={this.props.reviewerImageUrl}
						width={48}
						height={48}
					/>
					<span className='reviewer-name'>{this.getFirstName()}</span>
				</div>
				<div className='review-element-right'>
					<Rating value={this.props.rating} />
					<LSpan className='review-time'>
						{strings.formatString(
							strings.RP_REVIEWED_IN,
							this.getReviewTime(),
						)}
					</LSpan>
					<span className='review-title'>{this.props.title}</span>
					<p className='review-content translate'>
						{this.props.content}
					</p>
				</div>
			</div>
		);
	}
}
