import React from 'react';
import Rating from '../common/rating';
import ReviewElementBase from '../common/reviewElement';
import Image from '../core/common/lazyImage';
import DateUtils from 'Utils/dateUtils';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

export default class ReviewElement extends ReviewElementBase {
	getReviewTime = () => DateUtils.format(this.props.reviewTime, 'mmmm, yyyy');

	render() {
		return (
			<div className='review-element'>
				<div className='review-element-left'>
					<Image
						className='reviewer-image'
						alt={this.props.nonCustomerName}
						url={this.props.reviewerImageUrl}
						width={48}
						height={48}
					/>
					<span className='reviewer-name'>{this.getFirstName()}</span>
				</div>
				<div className='review-element-right'>
					<Rating value={this.props.rating} />
					<LSpan className='review-time'>
						{strings.formatString(
							strings.RP_REVIEWD_IN,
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
