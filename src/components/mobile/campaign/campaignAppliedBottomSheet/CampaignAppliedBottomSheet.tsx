import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Button, Swipesheet, Text } from '@headout/eevee';
import SvgCross from '@headout/onix/web/ui/cross/Cross';
import { css } from '@headout/pixie/css';

import { campaignBottomSheetStyles } from 'Components/mobile/campaign/campaignAppliedBottomSheet/styles';
import Countdown from 'Components/mobile/campaign/components/countdown';

import { getCampaignDetails, getUser } from 'Utils/stateUtils';

import { setShowCampaignAppliedModal } from 'Actions/campaign';

import { strings } from 'Constants/strings';

export const CampaignAppliedBottomSheet = () => {
	const [isOpen, setIsOpen] = useState(false);
	const contentWrapperRef = useRef(null);
	const dispatch = useDispatch();
	const user = useSelector(getUser);
	const {
		discountInfo,
		campaignExpiry,
		showCampaignAppliedModal,
		autoApplied,
	} = useSelector(getCampaignDetails);

	const handleClose = () => {
		setIsOpen(false);
	};

	useEffect(() => {
		setIsOpen(!!user && !!discountInfo && showCampaignAppliedModal);
	}, [user, discountInfo, showCampaignAppliedModal]);

	useEffect(() => {
		if (!isOpen) {
			dispatch(setShowCampaignAppliedModal(false));
		}
	}, [isOpen]);

	if (!discountInfo) return null;

	const styles = campaignBottomSheetStyles();

	return (
		<Swipesheet.Root
			open={isOpen}
			setOpen={setIsOpen}
			variant='contained'
			container={document.body}
		>
			<Swipesheet.Overlay />
			<Swipesheet.Content contentWrapperRef={contentWrapperRef}>
				<div className={styles.container}>
					<Button
						icon={
							<SvgCross
								width={16}
								height={16}
								className={css({
									color: 'semantic.cta.black',
								})}
							/>
						}
						variant='tertiary'
						btnType='transparent'
						as='button'
						className={styles.closeButton}
						onClick={handleClose}
					/>
					<div className={styles.content}>
						<Countdown endTime={campaignExpiry} theme='green' />
						<Text as='h1' className={styles.title}>
							{`${strings.CAMPAIGN.YOU_ARE_IN} ${strings.CAMPAIGN.ENJOY} `}
							<Text
								as='span'
								className={styles.discountHighlightText}
							>
								{strings.formatString(
									strings.CAMPAIGN.OFF_PERCENT,
									discountInfo.discountValue,
								)}
							</Text>{' '}
							{autoApplied && strings.CAMPAIGN.AUTO_APPLIED}
						</Text>
						<ul className={styles.list}>
							<li>
								<Text as='span'>
									{strings.formatString(
										strings.CAMPAIGN.ON_EXPERIENCES_ABOVE,
										discountInfo.minOrderValue,
									)}
								</Text>
							</li>
							<li>
								<Text as='span'>
									{strings.formatString(
										strings.CAMPAIGN.UP_TO,
										discountInfo.maxDiscountValue,
									)}
								</Text>
							</li>
						</ul>
					</div>
					<Button
						as='button'
						variant='primary'
						btnType='black'
						size='medium'
						primaryText={strings.CAMPAIGN.GOT_IT}
						onClick={handleClose}
					/>
				</div>
			</Swipesheet.Content>
		</Swipesheet.Root>
	);
};
