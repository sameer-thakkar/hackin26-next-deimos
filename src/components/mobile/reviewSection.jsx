import React from 'react';
import PropTypes from 'prop-types';
import ReviewElement from './reviewElement';
import Rating from '../common/rating';
import RatingBar from './ratingBar';
import { getReviewsPageUrl } from 'Utils/productUtils';
import Conditional from '../common/conditional';
/* Comps */
import LSpan from '../common/localizedTags/localizedSpan';
import withAmp from 'HOC/withAmp';
/* Constants */
import { strings } from 'Constants/strings';

class ReviewSection extends React.PureComponent {
	static propTypes = {
		userReviews: PropTypes.object,
		averageRating: PropTypes.number,
		collapsed: PropTypes.bool,
		onShowMoreClick: PropTypes.func,
		reviewsCount: PropTypes.number,
		ratingsCount: PropTypes.number,
		ratingsSplit: PropTypes.object,
		product: PropTypes.object,
		amp: PropTypes.bool,
	};

	state = {
		showCount: this.props.collapsed ? 3 : 10,
		paginationStep: 20,
	};

	onShowMoreClick = () => {
		const showAllReviewsCount = this.getShowAllReviewsCount();
		const count =
			this.state.showCount + this.state.paginationStep >
			showAllReviewsCount
				? showAllReviewsCount
				: this.state.showCount + this.state.paginationStep;
		this.setState({ showCount: count });
	};

	getProcessedReviews = (showCount = 3) =>
		this.props.userReviews.slice(0, showCount);

	getShowAllReviewsCount = () =>
		this.props.collapsed
			? this.props.reviewsCount
			: this.props.userReviews.length;

	render() {
		const { amp, product, onShowMoreClick, collapsed, params } = this.props;
		const reviewsPageUrl = getReviewsPageUrl({
			product,
			paramLang: params && params.lang,
		});
		const userReviews = this.getProcessedReviews(this.state.showCount);
		const reviewSectionComps = userReviews.map((userReview, index) => (
			<ReviewElement {...userReview} key={index} />
		));
		const ratingBarComps = [];
		const ratingData = {
			...{
				'5': 0,
				'4': 0,
				'3': 0,
				'2': 0,
				'1': 0,
			},
			...this.props.ratingsSplit,
		};

		Object.keys(ratingData)
			.reverse()
			.forEach(ratingStr => {
				const rating = Number(ratingStr);
				const count = Number(ratingData[ratingStr]);

				if (rating === 0) {
					return;
				}
				ratingBarComps.push(
					<RatingBar
						key={rating}
						rating={rating}
						count={count}
						totalCount={this.props.ratingsCount}
					/>,
				);
			});

		return (
			<div
				id={amp ? 'reviews-section' : null}
				className='reviews-section'
			>
				<Conditional if={collapsed}>
					<div className='sub-header'>
						<LSpan>{strings.PPRS_RATINGS_AND_REVIEWS}</LSpan>
					</div>
				</Conditional>
				<div className='ratings-desc'>
					<div className='ratings-average'>
						<div className='ratings-average-number'>
							<div className='ratings-average-number-text'>
								{parseFloat(
									this.props.averageRating.toFixed(1),
								)}
							</div>
							<div className='ratings-average-number-overall'>
								{strings.PPPR_OUT_OF_5}
							</div>
						</div>
						<Rating value={this.props.averageRating} />
					</div>
					<div className='ratings-dist'>{ratingBarComps}</div>
				</div>
				{reviewSectionComps}
				<Conditional
					if={this.state.showCount < this.getShowAllReviewsCount()}
				>
					{collapsed ? (
						<div
							className='show-more-button'
							onClick={amp ? null : onShowMoreClick}
							on={
								amp
									? `tap:AMP.navigateTo(url="${reviewsPageUrl}", target="_blank")`
									: null
							}
							role={amp ? 'button' : null}
							tabIndex={amp ? '0' : null}
						>
							<LSpan>{strings.PPPR_SHOW_MORE_CTA}</LSpan>
						</div>
					) : (
						<div
							className='show-more-button'
							onClick={this.onShowMoreClick}
						>
							<LSpan>
								{strings.formatString(
									strings.PPPR_LOAD_MORE,
									Math.min(
										20,
										this.getShowAllReviewsCount() -
											this.state.showCount,
									),
								)}
							</LSpan>
						</div>
					)}
				</Conditional>
			</div>
		);
	}
}

export default withAmp(ReviewSection);
