import { useCallback, useRef } from 'react';

import { Box, Button, Swipesheet, Text } from '@headout/eevee';
import { Modal } from '@headout/espeon/components/modals/Modal';
import ExternalLinkIcon from '@headout/onix/web/ui/stroke/miscellaneous/ExternalLink';
import { cx } from '@headout/pixie/css';

import {
	SWIPESHEET_DUPLICATE_URL,
	SWIPESHEET_ERROR_URL,
	SWIPESHEET_SUCCESS_URL,
} from 'Containers/common/creatorsCampaign/constants';
import { buildCreatorsCampaignUrl } from 'Containers/common/creatorsCampaign/utils';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { HEADOUT_APP_STORE_LINK } from 'Constants/constants';

import { useCreatorCampaignTrackEvent } from '../../hooks/useCreatorCampaignTrackEvent';

import { styles } from './styles';
import type { TClaimOverlayProps } from './types';
import { ClaimStatus } from './types';

const isSafeDeepLink = (url?: string): url is string => {
	if (!url) return false;
	try {
		return new URL(url).protocol === 'https:';
	} catch {
		return false;
	}
};

const getSwipesheetContent = (
	claimStatus: ClaimStatus,
	intl: ReturnType<typeof useIntlAdapter>,
	skipMinCartCheck?: boolean,
) => {
	switch (claimStatus) {
		case ClaimStatus.SUCCESS:
			return {
				title: intl.t(
					'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.SUCCESS_TITLE',
				),
				subtitle: intl.t(
					skipMinCartCheck
						? 'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.SUCCESS_SUBTITLE_NO_MIN_CART'
						: 'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.SUCCESS_SUBTITLE',
				),
				cta: intl.t('CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.SUCCESS_CTA'),
				iconUrl: SWIPESHEET_SUCCESS_URL,
				iconWidth: 305,
				iconHeight: 179,
				isSuccess: true,
				constrainSubtitle: false,
			};
		case ClaimStatus.DUPLICATE:
			return {
				title: intl.t(
					'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.DUPLICATE_TITLE',
				),
				subtitle: intl.t(
					'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.DUPLICATE_SUBTITLE',
				),
				cta: intl.t('CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.DUPLICATE_CTA'),
				iconUrl: SWIPESHEET_DUPLICATE_URL,
				iconWidth: 305,
				iconHeight: 179,
				isSuccess: false,
				constrainSubtitle: false,
			};
		case ClaimStatus.ERROR:
			return {
				title: intl.t('CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.ERROR_TITLE'),
				subtitle: intl.t(
					'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.ERROR_SUBTITLE',
				),
				cta: intl.t('CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.ERROR_CTA'),
				iconUrl: SWIPESHEET_ERROR_URL,
				iconWidth: 305,
				iconHeight: 146,
				isSuccess: false,
				constrainSubtitle: true,
			};
		case ClaimStatus.BROWSER_LIMIT:
			return {
				title: intl.t(
					'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.BROWSER_LIMIT_TITLE',
				),
				subtitle: intl.t(
					'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.BROWSER_LIMIT_SUBTITLE',
				),
				cta: intl.t(
					'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.BROWSER_LIMIT_CTA',
				),
				iconUrl: SWIPESHEET_ERROR_URL,
				iconWidth: 305,
				iconHeight: 146,
				isSuccess: false,
				constrainSubtitle: true,
			};
	}
};

export const ClaimOverlay = ({
	open,
	claimStatus,
	onClose,
	campaignId,
	email,
	deepLink,
	skipMinCartCheck,
}: TClaimOverlayProps) => {
	const intl = useIntlAdapter();
	const contentWrapperRef = useRef<HTMLDivElement>(null);
	const trackCampaignEvent = useCreatorCampaignTrackEvent(campaignId);
	const isDesktop = PlatformUtils.isDesktop();

	const handleSetOpen = (isOpen: boolean) => {
		if (!isOpen) onClose();
	};

	const content = claimStatus
		? getSwipesheetContent(claimStatus, intl, skipMinCartCheck)
		: null;
	const lastContentRef = useRef(content);
	if (content) lastContentRef.current = content;
	const displayContent = lastContentRef.current;

	const handlePrimaryClick = useCallback(() => {
		const ctaTypeMap: Record<ClaimStatus, string> = {
			[ClaimStatus.SUCCESS]: isDesktop
				? intl.t('CREATORS_CAMPAIGN.ANALYTICS.CTA_TYPE_BROWSE_WEBSITE')
				: intl.t('CREATORS_CAMPAIGN.ANALYTICS.CTA_TYPE_DOWNLOAD_APP'),
			[ClaimStatus.DUPLICATE]: intl.t(
				'CREATORS_CAMPAIGN.ANALYTICS.CTA_TYPE_TRY_ANOTHER_EMAIL',
			),
			[ClaimStatus.ERROR]: intl.t(
				'CREATORS_CAMPAIGN.ANALYTICS.CTA_TYPE_TRY_AGAIN',
			),
			[ClaimStatus.BROWSER_LIMIT]: intl.t(
				'CREATORS_CAMPAIGN.ANALYTICS.CTA_TYPE_CLOSE',
			),
		};

		if (claimStatus) {
			trackCampaignEvent({
				eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.CTA_CLICKED,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.USER_EMAIL]:
					email ?? '',
				[ANALYTICS_PROPERTIES.CTA_TYPE]: ctaTypeMap[claimStatus],
			});
		}

		if (content?.isSuccess) {
			const url = isDesktop
				? buildCreatorsCampaignUrl(campaignId, true)
				: isSafeDeepLink(deepLink)
				? deepLink
				: HEADOUT_APP_STORE_LINK;
			window.open(url, '_blank', 'noopener,noreferrer');
			return;
		}
		onClose();
	}, [
		claimStatus,
		onClose,
		email,
		deepLink,
		campaignId,
		content,
		intl,
		isDesktop,
		trackCampaignEvent,
	]);

	if (isDesktop) {
		return (
			<Modal
				open={open}
				onOpenChange={(isOpen: boolean) => {
					if (!isOpen) onClose();
				}}
				width={441}
				closeOnOverlayClick
				contentClassName={styles.desktopContent}
				header={{
					showSeparator: false,
					className: styles.desktopHeaderRow,
				}}
			>
				<Conditional if={displayContent}>
					<>
						<Box className={styles.imagePlaceholder}>
							<Image
								src={displayContent?.iconUrl ?? ''}
								width={displayContent?.iconWidth}
								height={displayContent?.iconHeight}
								alt=''
							/>
						</Box>
						<Text className={styles.title}>
							{displayContent?.title}
						</Text>
						<Text
							className={cx(
								styles.subtitle,
								displayContent?.constrainSubtitle &&
									styles.desktopSubtitleError,
								displayContent?.isSuccess &&
									styles.desktopSubtitleSuccess,
							)}
						>
							{displayContent?.subtitle}
						</Text>
						<Box className={styles.actions}>
							<Button
								as='button'
								size='medium'
								variant='primary'
								btnType={
									displayContent?.isSuccess
										? 'primary'
										: 'black'
								}
								primaryText={
									displayContent?.isSuccess
										? intl.t(
												'CREATORS_CAMPAIGN.CLAIM_SWIPESHEET.BROWSE_WEBSITE',
										  )
										: displayContent?.cta ?? ''
								}
								icon={
									displayContent?.isSuccess ? (
										<ExternalLinkIcon
											width={16}
											height={16}
										/>
									) : undefined
								}
								iconPosition='trailing'
								onClick={handlePrimaryClick}
								className={styles.button}
							/>
						</Box>
					</>
				</Conditional>
			</Modal>
		);
	}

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
					<Conditional if={displayContent}>
						<Box className={styles.container}>
							<Box className={styles.imagePlaceholder}>
								<Image
									src={displayContent?.iconUrl ?? ''}
									width={displayContent?.iconWidth}
									height={displayContent?.iconHeight}
									alt=''
								/>
							</Box>
							<Text className={styles.title}>
								{displayContent?.title}
							</Text>
							<Text className={styles.subtitle}>
								{displayContent?.subtitle}
							</Text>
							<Box className={styles.actions}>
								<Button
									as='button'
									size='medium'
									variant='primary'
									btnType={
										displayContent?.isSuccess
											? 'primary'
											: 'black'
									}
									primaryText={displayContent?.cta ?? ''}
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
