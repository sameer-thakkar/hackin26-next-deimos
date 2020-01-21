import React from 'react';
import Rating from '../common/rating';
import ReviewElementBase from '../common/reviewElement';
import Image from '../common/image';

export default class ReviewElement extends ReviewElementBase {
	render() {
		return (
			<div className='review-element'>
				<div className='review-element-top'>
					<div className='review-element-left'>
						<div className='reviewer-image'>
							<Image
								url={this.props.reviewerImageUrl}
								width={45}
								height={45}
								alt={this.props.nonCustomerName}
								visible={true}
							/>
						</div>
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
					<p className='review-content'>{this.props.content}</p>
				</div>
			</div>
		);
	}
}
