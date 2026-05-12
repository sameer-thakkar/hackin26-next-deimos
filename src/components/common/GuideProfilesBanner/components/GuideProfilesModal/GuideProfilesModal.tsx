import React, { useEffect, useMemo, useRef } from 'react';

import { Box, Button, Icon, Swipesheet, Text } from '@headout/eevee';
import type { TModalRef } from '@headout/espeon/components/common/Modal';
import { Modal } from '@headout/espeon/components/common/Modal';
import { ProfilesCarousel } from '@headout/espeon/components/ProfilesCarousel';
import { ReviewsSection } from '@headout/espeon/components/ReviewsSection';
import Cross from '@headout/onix/web/ui/cross/Cross';

import {
	formatGuideProfileReview,
	getGuidesCarouselData,
	getGuidesReviewsData,
} from 'Components/common/GuideProfilesBanner/utils';
import { getLegacyReviewsSectionStrings } from 'Components/common/reviewSection/intlAdapter';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';

import {
	closeButtonStyles,
	guideProfilesModalStyles,
	swiperWrapperStyles,
} from './styles';
import type { TGuideProfilesModal } from './types';

export const GuideProfilesModal = ({
	guidesIds,
	reviewsIds,
	openModal,
	closeModal,
}: TGuideProfilesModal) => {
	const intl = useIntlAdapter();
	const reviewsSectionStrings = useMemo(
		() => getLegacyReviewsSectionStrings(intl),
		[intl],
	);
	const modalRef = useRef<TModalRef>(null);
	const contentWrapperRef = useRef<HTMLDivElement>(null);
	const isMobile = !PlatformUtils.isDesktop();
	const styles = guideProfilesModalStyles({ isMobile });

	const handleOpenModal = () => {
		modalRef.current?.open?.();
	};

	const setModal = (open: boolean) => {
		if (!open) closeModal();
	};

	useEffect(() => {
		if (openModal && !isMobile) {
			handleOpenModal();
		}
	}, [openModal, isMobile]);

	const reviewsSectionTrackingContext = {
		onReviewCardView: (params?: { ranking?: number }) => {
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.GUIDE_PROFILES_EXPERIMENT
						.GUIDE_REVIEW_VIEWED,
				[ANALYTICS_PROPERTIES.PLACEMENT]: SELECT_PAGE.SELECT_PAGE_NAME,
				[ANALYTICS_PROPERTIES.RANKING]: params?.ranking,
			});
		},
		onGuideProfileReviewClick: () => {
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.GUIDE_PROFILES_EXPERIMENT
						.GUIDE_POPUP_COMPONENT_CLICKED,
				[ANALYTICS_PROPERTIES.PLACEMENT]: SELECT_PAGE.SELECT_PAGE_NAME,
				[ANALYTICS_PROPERTIES.COMPONENT]: SELECT_PAGE.GUIDE_REVIEW,
			});
		},
	};

	const guidesData = useMemo(
		() => (guidesIds ? getGuidesCarouselData(guidesIds) : []),
		[guidesIds],
	);
	const formattedReviews = useMemo(
		() =>
			reviewsIds
				? getGuidesReviewsData(reviewsIds)
						.map(formatGuideProfileReview)
						.filter((r): r is NonNullable<typeof r> => r !== null)
				: [],
		[reviewsIds],
	);

	if (!guidesIds || !reviewsIds) return null;

	const mainContent = (
		<Box className={styles.mainContent}>
			<Box>
				<Text className={styles.sectionTitle} align='center'>
					{intl.t('GUIDE_PROFILES.MODAL_TITLE')}
				</Text>
				<Text className={styles.sectionSubtitle} align='center'>
					{intl.t('GUIDE_PROFILES.MODAL_SUBTITLE')}
				</Text>
			</Box>
			<ProfilesCarousel
				guidesData={guidesData}
				variant='vertical'
				isMobile={isMobile}
				trackEvent={trackEvent}
				experimentPlacement={SELECT_PAGE.SELECT_PAGE_NAME}
			/>
			<Box className={styles.reviewsSectionWrapper}>
				<ReviewsSection
					reviews={formattedReviews}
					lang='en'
					isMobile={isMobile}
					strings={reviewsSectionStrings}
					sectionTitle={intl.t(
						'GUIDE_PROFILES.REVIEWS_SECTION_TITLE',
					)}
					variant='guide-profiles-dedicated'
					showTrustPilotBadge={false}
					fullWidthHeading={false}
					consumer='default'
					overrideStyles={{
						carouselRoot: swiperWrapperStyles,
					}}
					trackingContext={reviewsSectionTrackingContext}
					reviewCardTrackingContext={
						isMobile ? reviewsSectionTrackingContext : undefined
					}
				/>
			</Box>
		</Box>
	);

	if (isMobile)
		return (
			<Swipesheet.Root
				variant='contained'
				container={
					typeof window !== 'undefined' ? document?.body : null
				}
				open={openModal}
				onSlideDownCallback={closeModal}
				setOpen={setModal}
				closeOnTapOutside
			>
				<Swipesheet.Portal>
					<Swipesheet.Overlay />
					<Swipesheet.Content contentWrapperRef={contentWrapperRef}>
						{mainContent}
						<Box className={styles.closeButtonContainer}>
							<Button
								as='button'
								size='medium'
								state='default'
								variant='primary'
								btnType='transparent'
								onClick={e => {
									e.stopPropagation();
									closeModal();
								}}
								icon={<Icon svg={Cross} />}
								whiteSpace={'nowrap'}
								overrideStyles={{
									root: closeButtonStyles,
								}}
							/>
						</Box>
					</Swipesheet.Content>
				</Swipesheet.Portal>
			</Swipesheet.Root>
		);

	return (
		<Modal
			onClose={closeModal}
			ref={modalRef}
			showCloseIcon
			contentClassName={styles.root}
			closeButtonSize='small'
			modalBorderRadius='12'
		>
			{mainContent}
		</Modal>
	);
};
