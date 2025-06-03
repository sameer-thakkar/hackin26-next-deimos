import React, { useEffect, useRef, useState } from 'react';

import { Box, Icon, Link, Text } from '@headout/eevee';
import ChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';
import { css, cx } from '@headout/pixie/css';

import Image from 'Components/common/image';
import Rating from 'Components/common/rating';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import dayjs from 'Utils/dayjsUtil';
import { getRandomImage } from 'Utils/reviewUtils';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';

import type { TReview } from 'ReduxTypes/review';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEFAULT_REVIEWER_NAME } from 'Constants/constants';
import { strings } from 'Constants/strings';

interface ReviewProps {
	review: TReview;
	onReadMore?: () => void;
	rank: number;
}

/**
 * UserReviewCard Component
 * Displays a single review card with user information, rating, and review content.
 */

export const UserReviewCard: React.FC<ReviewProps> = ({
	review,
	onReadMore,
	rank,
}) => {
	const {
		nonCustomerName,
		reviewerImgUrl,
		reviewTime,
		rating,
		content,
		translatedContent,
	} = review;

	const getCapitalizedFirstName = (nonCustomerName: string) => {
		return capitalizeFirstLetter(
			(nonCustomerName ?? '').toLowerCase().trim() ===
				DEFAULT_REVIEWER_NAME
				? nonCustomerName ?? ''
				: getFirstName(nonCustomerName),
		);
	};

	const profileImage =
		reviewerImgUrl || getRandomImage(nonCustomerName || '');
	const formattedDate = dayjs(reviewTime).format('MMM, YYYY');
	const displayContent = translatedContent || content;

	const [isScalingDown, setIsScalingDown] = useState(false);
	const [isScalingUp, setIsScalingUp] = useState(false);

	const timeoutRef = useRef<NodeJS.Timeout | null>(null);

	const userReviewCardRef = useRef<any>(null);

	const isVisible = useOnScreen({
		ref: userReviewCardRef,
		disconnectAfterOneIntersection: true,
	});

	useEffect(() => {
		if (!isVisible) return;
		trackEvent({
			eventName: 'Pinned Review Card Viewed',
			[ANALYTICS_PROPERTIES.RANKING]: rank,
		});
	}, [isVisible, rank]);

	useEffect(() => {
		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	const animationClass = isScalingDown
		? styles.scaleDown
		: isScalingUp
		? styles.scaleUp
		: '';

	const handleClick = () => {
		if (isScalingDown || isScalingUp || !onReadMore) return;

		// Clear any existing timeout
		if (timeoutRef.current) clearTimeout(timeoutRef.current);

		// Start scale down animation
		setIsScalingDown(true);

		// After scale down completes, start scale up
		timeoutRef.current = setTimeout(() => {
			setIsScalingDown(false);
			setIsScalingUp(true);

			// Clear previous timeout before assigning new one
			if (timeoutRef.current) clearTimeout(timeoutRef.current);

			// After scale up completes, trigger action
			timeoutRef.current = setTimeout(() => {
				setIsScalingUp(false);
				trackEvent({
					eventName: 'Pinned Review Clicked',
					[ANALYTICS_PROPERTIES.RANKING]: rank,
				});
				onReadMore();
			}, 150);
		}, 150);
	};

	return (
		<Box
			onClick={handleClick}
			className={cx(styles.reviewCard, animationClass)}
			ref={userReviewCardRef}
		>
			{/* User information section */}
			<Box className={styles.reviewerDetails}>
				<Box className='reviewer-image'>
					<Image
						src={profileImage}
						alt={`${nonCustomerName}'s profile picture`}
						height={36}
						width={36}
						density={2.1}
					/>
				</Box>

				<Box width='100%'>
					<Text className='reviewer-name'>
						{getCapitalizedFirstName(nonCustomerName)}
					</Text>
					<Box className='review-details'>
						<Text className='review-date'>{formattedDate}</Text>
						<Box className='delimiter' />
						<Text className='verified-booking'>
							{strings.REVIEW_SECTION.TRUST_VB_TAG}
						</Text>
					</Box>
				</Box>
			</Box>

			{/* Rating section */}
			<Box className={styles.ratingContainer}>
				<Rating value={rating} showValue={false} />
			</Box>

			{/* Review content section */}
			<Box>
				<Text className={styles.reviewContent}>{displayContent}</Text>
			</Box>

			<Box className={styles.readMoreContainer}>
				<Link
					as='button'
					size='regular'
					text={strings.READ_MORE}
					linkType='grey1'
					heavy={true}
					underline={false}
					trailingIcon={
						<Icon
							svg={ChevronRight}
							name='chevron-right'
							strokeWidth={1.5}
						/>
					}
				/>
			</Box>
		</Box>
	);
};

const styles = {
	reviewCard: css({
		minWidth: '282px',
		padding: 'space.12',
		paddingBottom: 'space.14',
		borderRadius: 'radius.12',
		transition: 'transform 0.15s cubic-bezier(0, 0, 0.3, 1)',
		willChange: 'transform',
		boxShadow:
			'0px -4px 0px 0px #E2E2E280 inset, 0px 2px 6px -2px #E2E2E2, 0px 0px 0px 1px #E2E2E2',

		'@media (min-width: 768px)': {
			boxShadow:
				'0px -4px 0px 0px #F8F8F8 inset, 0px 2px 6px -2px #E2E2E2, 0px 0px 0px 1px #E2E2E2',
			marginRight: '12px',
		},
	}),

	scaleDown: css({
		transform: 'scale(0.95)',
	}),

	scaleUp: css({
		transform: 'scale(1)',
	}),

	reviewerDetails: css({
		display: 'flex',
		alignItems: 'center',
		gap: 'space.6',
		width: '100%',

		'& .reviewer-image': {
			width: '36px',
			height: '36px',
			borderRadius: 'radius.50p',
			background: 'semantic.surface.dark.primary.1',
			overflow: 'hidden',
			flexShrink: 0,
		},

		'& .reviewer-name': {
			textStyle: 'Semantics/Heading/Small',
			whiteSpace: 'nowrap',
			overflow: 'hidden',
			textOverflow: 'ellipsis',
			width: '82%',
			flexShrink: 1,
		},

		'& .review-details': {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.4',

			'& .delimiter': {
				width: '4px',
				height: '4px',
				marginTop: 'space.2',
				background: 'token(colors.semantic.dividers.dark)',
				borderRadius: 'radius.50p',
			},

			'& .verified-booking, & .review-date': {
				textStyle: 'Semantics/UI Label/Small',
				color: 'semantic.text.grey.3',
			},
		},
	}),

	ratingContainer: css({
		marginTop: 'space.12',
		marginBottom: 'space.6',

		'@media (min-width: 768px)': {
			marginBottom: 'space.4',
		},
	}),

	reviewContent: css({
		textStyle: 'Semantics/Para/Regular',
		// @ts-expect-error
		display: '-webkit-box',
		WebkitLineClamp: 3,
		WebkitBoxOrient: 'vertical',
		overflow: 'hidden',
		textOverflow: 'ellipsis',
	}),

	readMoreContainer: css({
		marginTop: 'space.4',
	}),
};
