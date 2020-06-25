import React from 'react';
import PropTypes from 'prop-types';
import smoothScroll from 'smoothscroll';
import ReviewCard from './reviewCard';
import PlatformUtils from 'Utils/platformUtils';
import { DEVICE_TYPE } from 'Constants/constants';

class TopReviews extends React.Component {
	static propTypes = {
		userReviews: PropTypes.object.isRequired,
		productName: PropTypes.string.isRequired,
		numberOfReviews: PropTypes.number,
	};

	shouldComponentUpdate(nextProps) {
		return (
			nextProps.userReviews !== this.props.userReviews ||
			nextProps.productName !== this.props.productName ||
			nextProps.numberOfReviews !== this.props.numberOfReviews
		);
	}

	onReadMoreClick = index => {
		const deviceType = PlatformUtils.detectDevice();
		let headerClass;
		if (deviceType === DEVICE_TYPE.DESKTOP) {
			headerClass = 'header';
		} else {
			headerClass = 'mobile-header';
		}
		const node = document.getElementsByClassName('review-element')[index];
		const headerNode = document.getElementsByClassName(headerClass)[0];
		const top = node.getBoundingClientRect().top - headerNode.offsetHeight;
		smoothScroll(top + pageYOffset);
	};

	getReviewsToShow(numberOfReviews) {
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
