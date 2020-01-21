import React from 'react';
import Rating from 'Components/common/rating';
import ReviewElementBase from 'Components/common/reviewElement';
import LazyImage from 'Components/core/common/lazyImage';
import DateUtils from 'Utils/dateUtils';

export default class ReviewElement extends ReviewElementBase {
	getReviewTime = () => DateUtils.format(this.props.reviewTime, 'mmmm, yyyy');

	render() {
		return (
			<div className='review-element'>
				<div className='review-element-top'>
					<div className='review-element-left'>
						<LazyImage
							className='reviewer-image'
							url={this.props.reviewerImageUrl}
							width={45}
							height={45}
							alt={this.props.nonCustomerName}
							render={false}
						/>
					</div>
					<div className='review-element-center'>
						<span className='reviewer-name'>
							{this.getFirstName()}
						</span>
						<Rating value={this.props.rating} />
					</div>
					<div className='review-element-right'>
						<span className='review-time'>
							{this.getReviewTime()}
						</span>
					</div>
				</div>
				<div className='review-element-bottom'>
					<span className='review-title'>{this.props.title}</span>
					<p className='review-content translate'>
						{this.props.content}
					</p>
				</div>
			</div>
		);
	}
}
