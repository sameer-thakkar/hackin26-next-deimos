import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import moment from 'moment-timezone';

import Image from 'Components/common/lazyImage';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Rating from 'Components/common/productPageRevamped/rating';

import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';

const ReviewWrapper = styled.div`
	position: relative;
	margin-top: 3.2rem;

	@media (max-width: 768px) {
		margin-top: 2.4rem;
		max-width: 100%;
		word-break: break-word;
	}
`;

const ReviewHeader = styled.div`
	display: grid;
	grid-template-columns: max-content min-content max-content;
	grid-template-rows: repeat(2, max-content);
	grid-column-gap: 0.5rem;

	margin: 1rem 0;
	align-items: center;

	.review-time {
		color: ${colors.GREY['66']};
		font-size: 1.2em;
		margin-left: 1rem;
		vertical-align: middle;
	}

	@media (max-width: 768px) {
		grid-template-columns: max-content min-content auto;
		.review-time {
			margin-left: auto;
		}
	}
`;

const ReviewerImage = styled.div`
	grid-row-start: span 2;
	margin-right: 0.5rem;

	.reviewer-image {
		border-radius: 50%;
		margin: 0 auto;
	}
`;

const ReviewerName = styled.span`
	display: block;
	overflow: hidden;
	width: 100%;

	font-family: ${fonts.HALYARD.DISPLAY};
	font-size: 1.8rem !important;
	font-weight: 500;
	letter-spacing: 0.06rem;
	text-overflow: ellipsis;
	word-wrap: break-word;
	white-space: nowrap;
`;

const RatingContainer = styled.div`
	grid-column-start: span 2;
`;

const ReviewContentWrapper = styled.div`
	display: inline-block;
	flex: 1;
	word-break: break-word;
	hyphens: auto;
`;

const ReviewTitle = styled.span`
	display: block;
	width: 100%;
	margin: 0.5em 0 0 0;
	overflow: hidden;

	color: ${colors.CYAN};
	text-overflow: ellipsis;
	word-wrap: break-word;
	line-height: 1.5em;
	font-size: 1.6rem;
	font-weight: 400;
`;

const ReviewContent = styled.div`
	line-height: 2.8rem;
	font-size: 1.7rem;
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};
	color: ${colors.GREY['44']};
	width: 100%;
	margin-bottom: 1rem;
	white-space: pre-line;

	@media (max-width: 768px) {
		line-height: 2.2rem;
		font-size: 1.5rem;
	}
`;

export default function ReviewElement({
	nonCustomerName,
	rating,
	title,
	content,
	reviewerImageUrl,
	reviewTime,
}) {
	const getReviewTime = () => moment(reviewTime).format('MMMM YYYY');

	const getCapitalizedFirstName = () => {
		return capitalizeFirstLetter(getFirstName(nonCustomerName));
	};

	const imageUrl = getImgixImageUrlFixed({
		url: reviewerImageUrl,
		width: 48,
		height: 48,
		compression: 60,
	});

	return (
		<ReviewWrapper>
			<ReviewHeader>
				<ReviewerImage>
					<Image
						className='reviewer-image'
						alt={nonCustomerName}
						url={imageUrl}
						width={48}
						height={48}
					/>
				</ReviewerImage>

				<ReviewerName>{getCapitalizedFirstName()}</ReviewerName>

				<LSpan className='review-time'>{getReviewTime()}</LSpan>

				<RatingContainer>
					<Rating value={rating} fillColor={colors.CANDY_PINK} />
				</RatingContainer>
			</ReviewHeader>

			<ReviewContentWrapper>
				<ReviewTitle>{title}</ReviewTitle>

				<ReviewContent className='translate'>{content}</ReviewContent>
			</ReviewContentWrapper>
		</ReviewWrapper>
	);
}

ReviewElement.propTypes = {
	nonCustomerName: PropTypes.string,
	rating: PropTypes.number,
	title: PropTypes.string,
	content: PropTypes.string,
	reviewerImageUrl: PropTypes.string,
	reviewTime: PropTypes.number,
};
