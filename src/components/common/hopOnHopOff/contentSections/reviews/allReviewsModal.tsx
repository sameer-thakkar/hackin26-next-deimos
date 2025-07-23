import React, { useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';

/* eslint-disable-next-line no-restricted-imports */
import { Box, Icon, Swipesheet, Text } from '@headout/eevee';
import Cross from '@headout/onix/web/ui/cross/Cross';
import { css } from '@headout/pixie/css';

import ReviewSectionDesktop from 'Components/desktop/reviewSection';
import ReviewSectionMobile from 'Components/mobile/reviewSection';

import { truncateNumber } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

const DRAG_DOWN_THRESHOLD = 10;

interface AllReviewsModalProps {
	open: boolean;
	setOpen: (open: boolean) => void;
	product: {
		reviewsDetails: {
			averageRating: number;
			reviewsCount: number;
			showRatings: boolean;
			reviewCountries: any[];
			ratingsSplit: Record<string, number>;
			ratingsCount: number;
		};
	};
	allReviews: any[];
	primaryReviews: any[];
}

const reviewOverlayWrapper = css({
	padding: 'space.14',
	zIndex: 101,
	backgroundColor: 'semantic.surface.light.white',
});

const overlayBodyContainer = css({
	flex: 1,
	overflow: 'hidden !important',
	overflowY: 'auto !important',
	WebkitOverflowScrolling: 'touch',
});

const headerContainer = css({
	display: 'flex',
	justifyContent: 'space-between',
	padding: 'space.16',
	borderBottom: '1px solid token(colors.semantic.dividers.dark)',
	position: 'sticky',
	width: '100%',
	top: '0',

	background: 'semantic.surface.light.white',
	zIndex: '100',

	'&::after': {
		content: '""',
		position: 'absolute',
		top: 'space.6',
		left: '50%',
		transform: 'translateX(-50%)',
		width: '52px',
		height: '6px',
		borderRadius: '60px',
		background: 'semantic.surface.light.grey.3',
	},
});

const headingStyles = css({
	textStyle: 'heading.small',
});

/**
 * AllReviewsModal Component
 *
 * A modal that displays all the reviews for a product using a swipesheet
 * interaction pattern on mobile and a modal on desktop.
 */
export const AllReviewsModal: React.FC<AllReviewsModalProps> = ({
	open,
	setOpen,
	product,
	allReviews,
	primaryReviews,
}) => {
	const contentWrapperRef = useRef<HTMLDivElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);

	const currentLanguage = useSelector(getCurrentLanguageCode);

	const isDesktop = PlatformUtils.isDesktop();
	const ReviewSection = isDesktop
		? ReviewSectionDesktop
		: ReviewSectionMobile;

	const { reviewsDetails } = product;
	const {
		averageRating,
		reviewsCount,
		reviewCountries,
		ratingsSplit,
		ratingsCount,
	} = reviewsDetails;

	const allReviewsWithImages = getReviewsWithImageUrls(allReviews);
	const formattedRatingsCount = truncateNumber(ratingsCount);

	const handleClose = useCallback(() => setOpen(false), [setOpen]);

	return (
		<Swipesheet.Root
			closeOnTapOutside
			drag
			dragDownThreshold={DRAG_DOWN_THRESHOLD}
			open={open}
			setOpen={setOpen}
			variant='85p'
			container={typeof window !== 'undefined' ? document?.body : null}
			scrollingContainerRef={containerRef}
			zIndex={2000}
		>
			<Swipesheet.Portal>
				<Swipesheet.Overlay />
				<Swipesheet.Content
					className='reviews-overlay-content'
					contentWrapperRef={contentWrapperRef}
				>
					<Box
						className={overlayBodyContainer}
						ref={containerRef as any}
					>
						{/* Header */}
						<Box className={headerContainer}>
							<Text className={headingStyles}>
								{strings.formatString(`${strings.REVIEWS.plural}
								(${formattedRatingsCount})`)}
							</Text>
							<Icon
								svg={Cross}
								height={16}
								width={16}
								onClick={handleClose}
								strokeWidth={1.5}
							/>
						</Box>

						{/* Reviews content */}
						<Box className={reviewOverlayWrapper}>
							<ReviewSection
								userReviews={allReviewsWithImages}
								averageRating={averageRating}
								collapsed={false}
								compactHeader
								reviewsCount={reviewsCount}
								ratingsCount={ratingsCount}
								ratingsSplit={ratingsSplit}
								reviewCountries={reviewCountries}
								showSortOption={true}
								sortType={strings.MOST_RELEVANT}
								product={product}
								currentLanguage={currentLanguage}
								topReviews={primaryReviews}
								isInModal={true}
							/>
						</Box>
					</Box>
				</Swipesheet.Content>
			</Swipesheet.Portal>
		</Swipesheet.Root>
	);
};
