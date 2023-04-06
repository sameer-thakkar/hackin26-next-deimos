import React from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'smoo... Remove this comment to see the full error message
import smoothScroll from 'smoothscroll';

import PlatformUtils from 'Utils/platformUtils';

import { DEVICE_TYPE } from 'Constants/constants';

import ReviewCard from './reviewCard';

type Props = {
	userReviews?: any;
	productName?: string;
	numberOfReviews?: number;
};

class TopReviews extends React.Component<Props> {
	shouldComponentUpdate(nextProps: Props) {
		return (
			nextProps.userReviews !== this.props.userReviews ||
			nextProps.productName !== this.props.productName ||
			nextProps.numberOfReviews !== this.props.numberOfReviews
		);
	}

	onReadMoreClick = (index: any) => {
		// @ts-expect-error TS(2554): Expected 1 arguments, but got 0.
		const deviceType = PlatformUtils.detectDevice();
		let headerClass;
		if (deviceType === DEVICE_TYPE.DESKTOP) {
			headerClass = 'header';
		} else {
			headerClass = 'mobile-header';
		}
		const node = document.getElementsByClassName('review-element')[index];
		const headerNode = document.getElementsByClassName(headerClass)[0];
		const top =
			node.getBoundingClientRect().top - (headerNode as any).offsetHeight;
		smoothScroll(top + pageYOffset);
	};

	getReviewsToShow(numberOfReviews: any) {
		const userReviews = [];
		for (const userReview of this.props.userReviews) {
			const {
				nonCustomerName,
				rating,
				title,
				content,
				reviewerImageUrl,
			} = userReview;
			userReviews.push({
				nonCustomerName,
				rating,
				title,
				content,
				reviewerImageUrl,
			});
		}
		const displaySize = Math.min(userReviews.length, numberOfReviews || 2);
		return userReviews.slice(0, displaySize);
	}

	render() {
		const reviewsToShow = this.getReviewsToShow(this.props.numberOfReviews);
		const reviewCards = reviewsToShow.map((userReview, index) => (
			<ReviewCard
				{...userReview}
				key={index}
				onReadMoreClick={() => this.onReadMoreClick(index)}
			/>
		));
		return (
			<div className='top-reviews-container'>
				<h2 className='top-reviews-header sub-header'>
					<span>{`Reviews of ${this.props.productName}`}</span>
				</h2>
				<div className='top-reviews-cards'>{reviewCards}</div>
			</div>
		);
	}
}

export default TopReviews;
