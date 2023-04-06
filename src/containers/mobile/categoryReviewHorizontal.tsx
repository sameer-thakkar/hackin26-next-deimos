import React from 'react';
import { connect } from 'react-redux';

import ReviewCard from 'Components/common/reviewCard';

import { fetchReviewsByCategoryId } from 'Thunks/review';

import { strings } from 'Constants/strings';

type CategoryReviewSectionElemsProps = {
	category?: any;
	cityName?: string;
	fetchReviewsByCategory?: (...args: any[]) => any;
	reviews?: any;
};

type CategoryReviewSectionElemsState = any;

class CategoryReviewSectionElems extends React.PureComponent<
	CategoryReviewSectionElemsProps,
	CategoryReviewSectionElemsState
> {
	constructor(props: CategoryReviewSectionElemsProps) {
		super(props);
		this.state = {
			activeOverlay: false,
		};
		// Fetch reviews,
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.fetchReviewsByCategory(this.getCategoryId());
	}

	onReadMoreClick = (index: any) => {
		// Do something
		this.setState({ clickedReviewIndex: index, activeOverlay: true });
	};
	getFakeImageUrl(index: any) {
		const n = ((this.getCategoryId() + index) % 200) + 1;
		return `https://cdn-s3-open.headout.com/reviews/${n}.jpg`;
	}
	getCategoryId = () => this.props.category?.ID || this.props.category?.id;
	getCategoryName = () =>
		this.props.category?.NAME || this.props.category?.displayName;
	getReviews = (userClassName = '') => {
		if (!this.props.reviews) {
			return null;
		}
		return this.props.reviews.map((userReview: any, index: any) => {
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
		if (!this.props.reviews || !this.props.reviews.length) {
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

const mapStateToProps = (state: any, ownProps: any) => {
	const categoryId = ownProps.category?.ID || ownProps.category?.id;
	return {
		reviews: state?.reviewStore?.byCategoryId?.[categoryId],
	};
};

const mapDispatchToProps = (dispatch: any, _ownProps: any) => ({
	fetchReviewsByCategory(categoryId: any) {
		dispatch(fetchReviewsByCategoryId({ categoryId }));
	},
});

const connectCategoryReviews = connect(mapStateToProps, mapDispatchToProps);
const CategoryReviewSection = connectCategoryReviews(
	CategoryReviewSectionElems,
);

export default CategoryReviewSection;
