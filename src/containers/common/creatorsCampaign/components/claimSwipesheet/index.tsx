import { useCallback, useRef } from 'react';

import { Box, Button, Swipesheet, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';

import { Duplicate } from 'Assets/svg/creatorsCampaign/mobile/Duplicate';
import { Error } from 'Assets/svg/creatorsCampaign/mobile/Error';
import { Success } from 'Assets/svg/creatorsCampaign/mobile/Success';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { HEADOUT_APP_STORE_LINK } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { useCreatorCampaignTrackEvent } from '../../hooks/useCreatorCampaignTrackEvent';

import { styles } from './styles';
import type { TClaimSwipesheetProps } from './types';
import { ClaimStatus } from './types';

const getSwipesheetContent = (claimStatus: ClaimStatus) => {
	const content = strings.CREATORS_CAMPAIGN.CLAIM_SWIPESHEET;

	switch (claimStatus) {
		case ClaimStatus.SUCCESS:
			return {
				title: content.SUCCESS_TITLE,
				subtitle: content.SUCCESS_SUBTITLE,
				cta: content.SUCCESS_CTA,
				Icon: Success,
			};
		case ClaimStatus.DUPLICATE:
			return {
				title: content.DUPLICATE_TITLE,
				subtitle: content.DUPLICATE_SUBTITLE,
				cta: content.DUPLICATE_CTA,
				Icon: Duplicate,
			};
		case ClaimStatus.ERROR:
			return {
				title: content.ERROR_TITLE,
				subtitle: content.ERROR_SUBTITLE,
				cta: content.ERROR_CTA,
				Icon: Error,
			};
	}
};

export const ClaimSwipesheet = ({
	open,
	claimStatus,
	onClose,
	campaignId,
	email,
}: TClaimSwipesheetProps) => {
	const contentWrapperRef = useRef<HTMLDivElement>(null);
	const trackCampaignEvent = useCreatorCampaignTrackEvent(campaignId);

	const handleSetOpen = (isOpen: boolean) => {
		if (!isOpen) onClose();
	};

	const content = claimStatus ? getSwipesheetContent(claimStatus) : null;

	const Icon = content?.Icon;

	const handlePrimaryClick = useCallback(() => {
		const analyticsContent = strings.CREATORS_CAMPAIGN.ANALYTICS;
		const ctaTypeMap: Record<ClaimStatus, string> = {
			[ClaimStatus.SUCCESS]: analyticsContent.CTA_TYPE_DOWNLOAD_APP,
			[ClaimStatus.DUPLICATE]:
				analyticsContent.CTA_TYPE_TRY_ANOTHER_EMAIL,
			[ClaimStatus.ERROR]: analyticsContent.CTA_TYPE_TRY_AGAIN,
		};

		if (claimStatus) {
			trackCampaignEvent({
				eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.CTA_CLICKED,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.USER_EMAIL]:
					email ?? '',
				[ANALYTICS_PROPERTIES.CTA_TYPE]: ctaTypeMap[claimStatus],
			});
		}

		if (claimStatus === ClaimStatus.SUCCESS) {
			window.open(
				HEADOUT_APP_STORE_LINK,
				'_blank',
				'noopener,noreferrer',
			);
			return;
		}
		onClose();
	}, [claimStatus, onClose, campaignId, email]);

	return (
		<Swipesheet.Root
			open={open}
			setOpen={handleSetOpen}
			variant='contained'
			container={typeof document !== 'undefined' ? document.body : null}
			drag
			closeOnTapOutside
			scrollingContainerRef={contentWrapperRef}
		>
			<Swipesheet.Portal>
				<Swipesheet.Overlay />
				<Swipesheet.Content
					contentWrapperRef={contentWrapperRef}
					className={styles.swipesheetContent}
				>
					<Conditional if={!!content}>
						<Box className={styles.container}>
							<Box className={styles.imagePlaceholder}>
								{Icon && <Icon />}
							</Box>
							<Text className={styles.title}>
								{content?.title}
							</Text>
							<Text className={styles.subtitle}>
								{content?.subtitle}
							</Text>
							<Box className={styles.actions}>
								<Button
									as='button'
									size='medium'
									variant='primary'
									btnType={
										claimStatus === ClaimStatus.SUCCESS
											? 'primary'
											: 'black'
									}
									primaryText={content?.cta ?? ''}
									onClick={handlePrimaryClick}
									className={styles.button}
								/>
							</Box>
						</Box>
					</Conditional>
				</Swipesheet.Content>
			</Swipesheet.Portal>
		</Swipesheet.Root>
	);
};
