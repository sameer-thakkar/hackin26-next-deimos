import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Button, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import { campaignBannerStyles } from 'Components/mobile/campaign/campaignBanner/styles';
import Countdown from 'Components/mobile/campaign/components/countdown';
import {
	checkAndApplyNewCampaign,
	getDiscountSubText,
	isEligibleForTofuDiscount,
	isValidCampaign,
} from 'Components/mobile/campaign/utils';

import CampaignBackground from 'Assets/svg/campaign/CampaignBackground';
import CampaignBackgroundSignedIn from 'Assets/svg/campaign/CampaignBackgroundSignedIn';
import CampaignDiscountIllustration from 'Assets/svg/campaign/CampaignDiscountIllustration';
import CampaignDiscountIllustrationSignedIn from 'Assets/svg/campaign/CampaignDiscountIllustrationSignedIn';
import { PlusStar } from 'Assets/svg/star';

import useABTesting from 'Hooks/useABTesting';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import {
	getCampaignDetails,
	getCurrentCityCode,
	getCurrentLanguageCode,
	getUser,
	isBot,
} from 'Utils/stateUtils';

import { setShowCampaignAppliedModal } from 'Actions/campaign';
import { openLoginModal, setLoginModalFlowType } from 'Actions/user';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';
import { LOGIN_MODAL_FLOW_TYPE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

export const CampaignBanner: React.FC = () => {
	const languageCode = useSelector(getCurrentLanguageCode);
	const cityCode = useSelector(getCurrentCityCode);
	const isUser = !useSelector(isBot);
	const {
		discountInfo,
		campaignExpiry,
		autoApplied,
		campaignId,
		isMysteryCampaign: isMystery,
	} = useSelector(getCampaignDetails);
	const isSignedIn = !!useSelector(getUser);
	const dispatch = useDispatch();
	const couponCodeVariant = useABTesting({
		shouldResolveVariant:
			!discountInfo &&
			isEligibleForTofuDiscount({
				campaignId,
				cityCode,
				langCode: languageCode,
			}) &&
			isUser,
		EXPERIMENT_TYPE: EXPERIMENT_NAMES.TOFU_CITY_PAGE_M5,
	});

	useEffect(() => {
		if (couponCodeVariant && !discountInfo) {
			checkAndApplyNewCampaign({
				variant: couponCodeVariant,
				dispatch,
				cityCode,
				langCode: languageCode,
				campaignId,
			});
		}
	}, [
		couponCodeVariant,
		dispatch,
		cityCode,
		languageCode,
		campaignId,
		discountInfo,
	]);

	if (!discountInfo || !isValidCampaign(cityCode, languageCode)) return null;
	if (campaignExpiry && campaignExpiry < Date.now()) return null;

	const handleSignInClick = (
		e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>,
	) => {
		e.stopPropagation();
		dispatch(setLoginModalFlowType(LOGIN_MODAL_FLOW_TYPE.CAMPAIGN));
		dispatch(setShowCampaignAppliedModal(true));
		dispatch(openLoginModal());
		trackEvent({
			eventName: ANALYTICS_EVENTS.SIGN_IN_BUTTON_CLICKED,
			section: CITY_PAGE.TOFU_COUPON,
		});
	};

	const handleBannerClick = () => {
		if (!isSignedIn) return;
		dispatch(setShowCampaignAppliedModal(true));
	};

	const styles = campaignBannerStyles({
		mystery: isMystery,
	});

	return (
		<TrackScrollIntoView
			callback={trackSectionViews(
				ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
				isMystery
					? CITY_PAGE.TOFU_MYSTERY_COUPON
					: CITY_PAGE.TOFU_COUPON,
				null,
				{
					[ANALYTICS_PROPERTIES.DISPLAY_TYPE]: !isSignedIn
						? 'Sign In'
						: 'Auto Apply',
				},
			)}
		>
			<div
				className='core-section-header-container'
				tabIndex={0}
				role={'button'}
				onClick={isSignedIn ? handleBannerClick : handleSignInClick}
			>
				<div className={styles.container}>
					<Conditional if={!!campaignExpiry}>
						<div className={styles.countdownContainer}>
							<PlusStar />
							<Text as='p' className={styles.countdownLabel}>
								{strings.CAMPAIGN.COUNTDOWN_LABEL}
							</Text>
							<Countdown endTime={campaignExpiry} />
						</div>
					</Conditional>
					<div className={styles.detailsContainer}>
						<RenderOneOf
							positionalConditions={[!isSignedIn, isSignedIn]}
						>
							<CampaignBackground />
							<CampaignBackgroundSignedIn />
						</RenderOneOf>
						<div className={styles.discountIllustration}>
							<RenderOneOf
								positionalConditions={[!isSignedIn, isSignedIn]}
							>
								<CampaignDiscountIllustration />
								<CampaignDiscountIllustrationSignedIn />
							</RenderOneOf>
						</div>
						<div className={styles.discountDetailsContainer}>
							<RenderOneOf
								positionalConditions={[isSignedIn, !isSignedIn]}
							>
								<Text
									as='p'
									className={styles.discountDetailsText}
								>
									{strings.CAMPAIGN.ENJOY}{' '}
									<Text
										as='span'
										className={styles.discountHighlightText}
									>
										{strings.formatString(
											strings.CAMPAIGN.OFF_PERCENT,
											discountInfo.discountValue,
										)}
									</Text>{' '}
									{autoApplied &&
										strings.CAMPAIGN.AUTO_APPLIED}
								</Text>
								<Text
									as='p'
									className={styles.discountDetailsText}
								>
									<RenderOneOf
										positionalConditions={[
											isMystery,
											!isMystery,
										]}
									>
										<>{strings.CAMPAIGN.MYSTERY_LABEL}</>
										<>
											<Text
												as='span'
												className={
													styles.discountHighlightText
												}
											>
												{strings.formatString(
													strings.CAMPAIGN
														.OFF_PERCENT,
													discountInfo.discountValue,
												)}
											</Text>{' '}
											{strings.formatString(
												strings.CAMPAIGN
													.ON_EXPERIENCES_ABOVE_LOWER_CASE,
												discountInfo.minOrderValue,
											)}
										</>
									</RenderOneOf>
								</Text>
							</RenderOneOf>
							<Conditional if={!isMystery || isSignedIn}>
								<Text as='p' className={styles.discountSubText}>
									{getDiscountSubText(
										isSignedIn,
										discountInfo,
									)}
								</Text>
							</Conditional>
						</div>
						<Conditional if={!isSignedIn}>
							<Button
								as='button'
								variant='secondary'
								size='small'
								btnType='black'
								primaryText={
									isMystery
										? strings.CAMPAIGN.CLAIM_OFFER
										: strings.CAMPAIGN.SIGN_IN_TO_CLAIM
								}
								className={styles.signInToClaimButton}
								width='fit-content'
								onClick={handleSignInClick}
							/>
						</Conditional>
					</div>
				</div>
			</div>
		</TrackScrollIntoView>
	);
};
