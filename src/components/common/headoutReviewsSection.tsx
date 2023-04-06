import React from 'react';

import PlatformUtils from 'Utils/platformUtils';

import { DEVICE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import ReviewCard from './reviewCard';

type State = any;

class HeadoutReviewSection extends React.PureComponent<{}, State> {
	constructor(props: {}) {
		super(props);
		this.state = {
			userReviews: [
				{
					nonCustomerName: 'Andrew',
					rating: 5,
					title: strings.REFERRAL_PAGE.HEADOUT_REVIEW.USER_REVIEWS[0]
						.TITLE,
					content:
						strings.REFERRAL_PAGE.HEADOUT_REVIEW.USER_REVIEWS[0]
							.CONTENT,
					reviewerImageUrl:
						'https://cdn-s3.headout.com/assets/images/reviews/13.jpg',
					className: '',
				},
				{
					nonCustomerName: 'Melissa',
					rating: 4,
					title: strings.REFERRAL_PAGE.HEADOUT_REVIEW.USER_REVIEWS[1]
						.TITLE,
					content:
						strings.REFERRAL_PAGE.HEADOUT_REVIEW.USER_REVIEWS[1]
							.CONTENT,
					reviewerImageUrl:
						'https://cdn-s3.headout.com/assets/images/reviews/2.jpg',
					className: '',
				},
				{
					nonCustomerName: 'Adeline',
					rating: 5,
					title: strings.REFERRAL_PAGE.HEADOUT_REVIEW.USER_REVIEWS[2]
						.TITLE,
					content:
						strings.REFERRAL_PAGE.HEADOUT_REVIEW.USER_REVIEWS[2]
							.CONTENT,
					reviewerImageUrl:
						'https://cdn-s3.headout.com/assets/images/reviews/23.jpg',
					className: '',
				},
			],
			activeOverlay: false,
		};
		// @ts-expect-error TS(2554): Expected 1 arguments, but got 0.
		(this as any).deviceType = PlatformUtils.detectDevice();
	}

	onReadMoreClick = (index: any) => {
		if ((this as any).deviceType === DEVICE_TYPE.MOBILE) {
			const userReviews = this.state.userReviews.slice();
			userReviews[index] = {
				...userReviews[index],
				className: 'highlight',
			};
			this.setState({ userReviews, activeOverlay: true });
		}
	};

	onClick = () => {
		if ((this as any).deviceType === DEVICE_TYPE.MOBILE) {
			this.setState((this as any).initialState);
		}
	};

	getReviews = (userClassName = '') =>
		this.state.userReviews.map((userReview: any, index: any) => {
			const {
				nonCustomerName,
				rating,
				title,
				content,
				reviewerImageUrl,
				className,
			} = userReview;
			return (
				<ReviewCard
					{...{
						nonCustomerName,
						rating,
						title,
						content,
						reviewerImageUrl,
					}}
					key={index}
					onReadMoreClick={() => this.onReadMoreClick(index)}
					className={`${userClassName} ${className}`}
				/>
			);
		});

	render() {
		return (
			<div className='core-column-container review-section-wrapper'>
				{(this as any).deviceType === DEVICE_TYPE.MOBILE ? (
					<div
						id='review-highlight'
						onClick={() => this.onClick()}
						className={this.state.activeOverlay ? 'active' : ''}
					>
						{this.getReviews('review-popup')}
					</div>
				) : null}
				<div className='reviews-wrapper'>{this.getReviews()}</div>
			</div>
		);
	}
}

export default HeadoutReviewSection;
