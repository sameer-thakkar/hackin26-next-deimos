import React, { useEffect, useState } from 'react';

import { Box, Link } from '@headout/eevee';
import { ProductCardBadge } from '@headout/espeon/components/ProductCardBadge';
import ChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';

import { GuideProfilesModal } from 'Components/common/GuideProfilesBanner/components/GuideProfilesModal';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';

import { TrackScrollIntoView } from '../trackInViewWrapper';

import { guideBannerStyles, OverridelinkStyles } from './styles';
import type { TGuideBanner, TGuideProfilesTgidData } from './types';
import { getGuideProfilesData } from './utils';

export const GuideProfilesBanner: React.FC<TGuideBanner> = ({
	productId,
	variantRanking,
}) => {
	const intl = useIntlAdapter();
	const [openModal, setOpenModal] = useState(false);
	const [isBannerVisible, setIsBannerVisible] = useState(false);
	const styles = guideBannerStyles({ isBannerVisible });

	useEffect(() => {
		const frameId = requestAnimationFrame(() => {
			setIsBannerVisible(true);
		});
		return () => cancelAnimationFrame(frameId);
	}, []);

	const currentTgidData: TGuideProfilesTgidData =
		getGuideProfilesData(productId);
	const handleCloseModal = () => {
		setOpenModal(false);
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.GUIDE_PROFILES_EXPERIMENT
					.GUIDE_PROFILES_POPUP_CLOSED,
			[ANALYTICS_PROPERTIES.PLACEMENT]: SELECT_PAGE.SELECT_PAGE_NAME,
		});
	};

	const handleOpenModal = () => {
		setOpenModal(true);
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.GUIDE_PROFILES_EXPERIMENT
					.GUIDE_PROFILE_ENTRY_POINT_CLICKED,
			[ANALYTICS_PROPERTIES.PLACEMENT]: SELECT_PAGE.SELECT_PAGE_NAME,
			[ANALYTICS_PROPERTIES.RANKING]: variantRanking,
		});
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.GUIDE_PROFILES_EXPERIMENT
					.GUIDE_PROFILES_POPUP_OPENED,
			[ANALYTICS_PROPERTIES.PLACEMENT]: SELECT_PAGE.SELECT_PAGE_NAME,
		});
	};

	const handleBadgeInView = () => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.GUIDE_PROFILES_EXPERIMENT
					.GUIDE_PROFILE_ENTRY_POINT_VIEWED,
			[ANALYTICS_PROPERTIES.PLACEMENT]: SELECT_PAGE.SELECT_PAGE_NAME,
			[ANALYTICS_PROPERTIES.RANKING]: variantRanking,
		});
	};

	if (!currentTgidData) return null;

	return (
		<Box
			role='button'
			tabIndex={0}
			onClick={handleOpenModal}
			className={styles.root}
			onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					handleOpenModal();
				}
			}}
		>
			<Box className={styles.content}>
				<Box className={styles.title}>
					{intl.t('GUIDE_PROFILES.BANNER_TITLE')}
				</Box>
				<Box className={styles.linkCta}>
					<Link
						as='button'
						size='small'
						linkType='grey1'
						underline={false}
						text={intl.t('GUIDE_PROFILES.KNOW_MORE')}
						trailingIcon={
							<ChevronRight
								width='12px'
								height='12px'
								className='chevron-icon'
							/>
						}
						className={OverridelinkStyles}
					/>
				</Box>
			</Box>
			<Box className={styles.badgeContainer}>
				<TrackScrollIntoView callback={handleBadgeInView}>
					<Box className={styles.badge}>
						<ProductCardBadge
							title={intl.t('GUIDE_PROFILES.BADGE_TITLE')}
							imageUrl={currentTgidData.productCardGuideAvatarUrl}
							onClick={handleOpenModal}
							variant='guideBanner'
						/>
					</Box>
				</TrackScrollIntoView>
			</Box>

			<GuideProfilesModal
				openModal={openModal}
				closeModal={handleCloseModal}
				guidesIds={currentTgidData.guideIds}
				reviewsIds={currentTgidData.reviewIds}
			/>
		</Box>
	);
};
