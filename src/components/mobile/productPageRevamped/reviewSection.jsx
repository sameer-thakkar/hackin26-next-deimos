import React from 'react';
import PropTypes from 'prop-types';
import { OrderedMap } from 'immutable';
import styled from 'styled-components';
import { getReviewsPageUrl } from 'Utils/productUtils';
import Conditional from 'Components/common/conditional';
/* Comps */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import withAmp from 'HOC/withAmp';
/* Constants */
import { strings } from 'Constants/strings';
import ReviewElement from 'Components/common/productPageRevamped/reviewElement';
import RatingBar from 'Components/common/productPageRevamped/ratingBar';
import RatingsStarsAndAverage from 'Components/common/productPageRevamped/ratingsStarsAndAverage';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const Wrapper = styled.div`
	margin: 0.8rem 0;
	font-family: ${fonts.HALYARD.TEXT};
`;

const ShowMoreButton = styled.button`
	border: 1px solid ${colors.GREY['44']};
	background-color: white;
	border-radius: 0.4rem;
	padding: 1em 2em;
	margin-top: 2.4rem;
	width: 100%;
	text-align: center;
	cursor: pointer;
	.show-more-text {
		font-family: ${fonts.HALYARD.DISPLAY};
		font-size: 1.6rem;
		letter-spacing: 0.06rem;
		color: ${colors.GREY['44']};
		font-weight: 500;
		line-height: 2rem;
	}
`;

const RatingsGraph = styled.div`
	margin-bottom: 4.8rem;
`;

class ReviewSection extends React.PureComponent {
	static propTypes = {
		userReviews: PropTypes.object.isRequired,
		averageRating: PropTypes.number.isRequired,
		collapsed: PropTypes.bool.isRequired,
		onShowMoreClick: PropTypes.func,
		reviewsCount: PropTypes.number.isRequired,
		ratingsCount: PropTypes.number.isRequired,
		ratingsSplit: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		amp: PropTypes.bool,
	};

	state = {
		showCount: this.props.collapsed ? 5 : 10,
		paginationStep: 20,
	};

	onShowMoreClick = e => {
		e.stopPropagation(); // prevent Accordion Collapse
		const showAllReviewsCount = this.getShowAllReviewsCount();
		const count =
			this.state.showCount + this.state.paginationStep >
			showAllReviewsCount
				? showAllReviewsCount
				: this.state.showCount + this.state.paginationStep;
		this.setState({ showCount: count });
	};

	getProcessedReviews = (showCount = 5) =>
		this.props.userReviews.slice(0, showCount);

	getShowAllReviewsCount = () =>
		this.props.collapsed
			? this.props.reviewsCount
			: this.props.userReviews.size;

	render() {
		const {
			amp,
			product,
			onShowMoreClick,
			collapsed,
			params,
			ratingsCount,
			averageRating,
		} = this.props;
		const reviewsPageUrl = getReviewsPageUrl({
			product,
			paramLang: params && params.lang,
		});
		const userReviews = this.getProcessedReviews(this.state.showCount);
		const reviewSectionComps = userReviews.map((userReview, index) => (
			<ReviewElement {...userReview.toJS()} key={index} />
		));
		const ratingBarComps = [];

		new OrderedMap()
			.set('5', 0)
			.set('4', 0)
			.set('3', 0)
			.set('2', 0)
			.set('1', 0)
			.merge(this.props.ratingsSplit)
			.forEach((countStr, ratingStr) => {
				const rating = Number(ratingStr);
				const count = Number(countStr);

				if (rating === 0) {
					return;
				}
				ratingBarComps.push(
					<RatingBar
						key={rating}
						rating={rating}
						count={count}
						totalCount={ratingsCount}
					/>,
				);
			});

		return (
			<Wrapper id={amp ? 'reviews-section' : null}>
				<div>
					<RatingsStarsAndAverage
						ratingsCount={ratingsCount}
						averageRating={averageRating}
					/>
					<RatingsGraph>{ratingBarComps}</RatingsGraph>
				</div>
				{reviewSectionComps}
				<Conditional
					if={this.state.showCount < this.getShowAllReviewsCount()}
				>
					{collapsed ? (
						<ShowMoreButton
							onClick={
								amp
									? null
									: e => {
											e.stopPropagation(); // prevent Accordion collapse
											onShowMoreClick();
									  }
							}
							on={
								amp
									? `tap:AMP.navigateTo(url="${reviewsPageUrl}", target="_blank")`
									: null
							}
							tabIndex={amp ? '0' : null}
						>
							<LSpan className='show-more-text'>
								{strings.PPPR_SHOW_MORE_CTA}
							</LSpan>
						</ShowMoreButton>
					) : (
						<ShowMoreButton
							className='show-more-button'
							onClick={this.onShowMoreClick}
						>
							<LSpan className='show-more-text'>
								{strings.formatString(
									strings.PPPR_LOAD_MORE,
									Math.min(
										20,
										this.getShowAllReviewsCount() -
											this.state.showCount,
									),
								)}
							</LSpan>
						</ShowMoreButton>
					)}
				</Conditional>
			</Wrapper>
		);
	}
}

export default withAmp(ReviewSection);
