import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import ReviewCard from 'Components/common/reviewCard';

import { fetchReviewsByCategoryId } from 'Thunks/review';
import { strings } from 'Constants/strings';

class CategoryReviewSectionElems extends React.PureComponent {
	static propTypes = {
		category: PropTypes.object.isRequired,
		cityName: PropTypes.string,
		fetchReviewsByCategory: PropTypes.func.isRequired,
		reviews: PropTypes.object,
	};

	constructor(props) {
		super(props);
		this.state = {
			activeOverlay: false,
		};
		// Fetch reviews,
		this.props.fetchReviewsByCategory(this.getCategoryId());
	}

	onReadMoreClick = index => {
		// Do something
		this.setState({ clickedReviewIndex: index, activeOverlay: true });
	};
	getFakeImageUrl(index) {
		const n = ((this.getCategoryId() + index) % 200) + 1;
		return `https://cdn-s3-open.headout.com/reviews/${n}.jpg`;
	}
	getCategoryId = () =>
		this.props.category.get('ID') || this.props.category.get('id');
	getCategoryName = () =>
		this.props.category.get('NAME') ||
		this.props.category.get('displayName');
	getReviews = (userClassName = '') => {
		if (!this.props.reviews) {
			return null;
		}
		return this.props.reviews.map((userReview, index) => {
			const { nonCustomerName, rating, title, content } = userReview;
			const className =
				this.state.clickedReviewIndex === index ? 'highlight' : '';
			return (
				<ReviewCard
					{...{
						nonCustomerName,
						rating,
						title,
						content,
						reviewerImageUrl: this.getFakeImageUrl(index),
					}}
					key={index}
					onReadMoreClick={() => this.onReadMoreClick(index)}
					className={`${userClassName} ${className}`}
				/>
			);
		});
	};

	render() {
		if (!this.props.reviews || !this.props.reviews.size) {
			return null;
		}
		return (
			<div className='core-column-container category-reviews-container'>
				<hr />
				<div className='heading'>
					<span>
						{strings.formatString(
							strings.WHAT_CUSTOMERS_LOVE,
							this.getCategoryName(),
							this.props.cityName,
						)}
					</span>
				</div>
				<div className='category-reviews-wrapper'>
					<div
						id='review-highlight'
						onClick={() => this.setState({ activeOverlay: false })}
						className={this.state.activeOverlay ? 'active' : ''}
					>
						{this.getReviews('review-popup')}
					</div>
					<div className='reviews-wrapper'>{this.getReviews()}</div>
				</div>
				<hr />
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const categoryId =
		ownProps.category.get('ID') || ownProps.category.get('id');
	return {
		reviews: state.getIn(['reviewStore', 'byCategoryId', categoryId]),
	};
};

const mapDispatchToProps = (dispatch, _ownProps) => ({
	fetchReviewsByCategory(categoryId) {
		dispatch(fetchReviewsByCategoryId({ categoryId }));
	},
});

const connectCategoryReviews = connect(mapStateToProps, mapDispatchToProps);
const CategoryReviewSection = connectCategoryReviews(
	CategoryReviewSectionElems,
);

export default CategoryReviewSection;
