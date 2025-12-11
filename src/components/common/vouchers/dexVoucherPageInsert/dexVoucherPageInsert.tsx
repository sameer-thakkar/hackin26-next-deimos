import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import Image from 'next/image';

import { Box, Button, Text } from '@headout/eevee';
import Copy from '@headout/onix/web/ui/stroke/Copy';
import Share from '@headout/onix/web/ui/stroke/Share';
import { css } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';
import {
	DEX_REDEMPTION_INSTRUCTIONS,
	generateDexShareMessage,
	HEADPHONE_IMAGE,
} from 'Utils/dexUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import type { IDexRedemptionDetail } from '../voucher/interface';
import {
	dexAudioGuideSubtitle,
	dexAudioGuideTitle,
	enterCodeText,
} from '../voucher/styles';

import { OctagonImage } from './octagonImage';

interface IDexVoucherPageInsertProps {
	dexRedemptionDetail: IDexRedemptionDetail | null;
}

export const DexVoucherPageInsert = (props: IDexVoucherPageInsertProps) => {
	const { dexRedemptionDetail } = props;
	const { eligible, redemptionCode, dexUrl, venueDetails } =
		dexRedemptionDetail ?? {};

	const [copied, setCopied] = useState(false);
	const [isAnimating, setIsAnimating] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const hasTrackedView = useRef(false);
	const language = useSelector(state => getCurrentLanguageCode(state));

	useEffect(() => {
		if (!eligible || !containerRef.current) return;

		const observer = new IntersectionObserver(
			entries => {
				const [entry] = entries;
				if (entry.isIntersecting && !hasTrackedView.current) {
					hasTrackedView.current = true;
					trackEvent({
						eventName: 'Dex Redemption Banner Viewed',
						properties: {
							'Banner Position': 'Voucher',
							'Platform Name': 'Desktop',
							Language: language,
						},
					});
				}
			},
			{ threshold: 0.5 },
		);

		observer.observe(containerRef.current);

		return () => {
			observer.disconnect();
		};
	}, [eligible, language]);

	const handleCopyPress = () => {
		if (!eligible || !redemptionCode || copied || isAnimating) return;

		setIsAnimating(true);

		if (navigator.clipboard) {
			navigator.clipboard.writeText(redemptionCode);
		}

		trackEvent({
			eventName: 'Dex Redemption CTA Clicked',
			properties: {
				'Banner Position': 'Voucher',
				'Platform Name': 'Web',
				Language: language,
				'CTA Type': 'Copy Code',
				'Banner Type': 'Full Banner',
			},
		});

		setCopied(true);

		setTimeout(() => {
			setCopied(false);
			setIsAnimating(false);
		}, 700);
	};

	const handleDownloadAudioguide = () => {
		if (!eligible || !dexUrl) return;
		trackEvent({
			eventName: 'Dex Redemption CTA Clicked',
			properties: {
				'Banner Position': 'Voucher',
				'Platform Name': 'Web',
				Language: language,
				'CTA Type': 'Download Audioguide',
				'Banner Type': 'Full Banner',
			},
		});
		window.open(dexUrl, '_blank');
	};

	const handleShareInvite = async () => {
		if (navigator.share) {
			trackEvent({
				eventName: 'Dex Redemption CTA Clicked',
				properties: {
					'Banner Position': 'Voucher',
					'Platform Name': 'Web',
					Language: language,
					'CTA Type': 'Share Audioguide',
					'Banner Type': 'Full Banner',
				},
			});
			await navigator
				.share({
					title: strings.formatString(
						strings.DEX_AUDIOGUIDE.TITLE,
						venueDetails?.title ?? '',
					),
					text: generateDexShareMessage(
						venueDetails?.title ?? '',
						dexUrl ?? '',
						redemptionCode ?? '',
					),
				})
				.catch(() => {});
		}
	};

	if (!eligible) return null;

	return (
		<Box
			ref={containerRef as unknown as React.LegacyRef<React.ElementType>}
			position='relative'
			borderRadius='radius.12'
			padding='space.2'
			margin={'24px 0'}
			overflow='hidden'
			background='linear-gradient(180deg, #E6CCFF 0%, #FFB300 36.54%, #E58D70 71.15%, #FF66AF 100%)'
			boxShadow='0px 4px 12px 2px #1111111A, 0px 1px 8px 0px #1111110D'
		>
			<Box
				background='core.primary.white'
				borderRadius='10px'
				padding='16px'
				display='flex'
				flexDirection='column'
				position='relative'
				overflow='hidden'
			>
				<Box
					display='flex'
					justifyContent='space-between'
					alignItems='flex-start'
				>
					<Box display='flex' flexDirection='column' flex={1}>
						<Text
							textStyle='ui.label.small.heavy'
							color='semantic.text.candy'
							className={dexAudioGuideSubtitle}
						>
							{strings.DEX_AUDIOGUIDE.SUBTITLE}
						</Text>
						<Text
							textStyle='heading.regular'
							color='semantic.text.grey.1'
							className={dexAudioGuideTitle}
						>
							{strings.formatString(
								strings.DEX_AUDIOGUIDE.TITLE,
								venueDetails?.title ?? '',
							)}
						</Text>
						<Text
							textStyle='para.regular'
							color='semantic.text.grey.2'
						>
							{strings.DEX_AUDIOGUIDE.DOWNLOAD_DEX}
						</Text>
					</Box>
				</Box>
				<Box
					background={
						copied ? 'core.subtlegreen.200' : 'core.grey.50'
					}
					border='1px dashed'
					borderColor='core.grey.300'
					borderRadius='8px'
					padding='12px'
					transition='all 0.4s ease'
					marginTop='12px'
				>
					<Box
						onClick={handleCopyPress}
						cursor='pointer'
						transition='all 0.2s ease'
						borderRadius='8px'
						aria-label={
							copied
								? 'Code copied'
								: `Copy invite code ${redemptionCode}`
						}
						role='button'
					>
						<Box
							display='flex'
							alignItems='center'
							gap='8px'
							position='relative'
							width='fit-content'
						>
							<Box
								position='relative'
								display='flex'
								alignItems='center'
								width='auto'
								transition='width 0.3s ease'
							>
								<Text
									textStyle='ui.label.medium'
									color='semantic.text.grey.1'
									className={css({
										fontWeight: '600',
										opacity: copied ? 0 : 1,
										transition: 'all 0.3s ease',
									})}
								>
									{copied
										? strings.DEX_AUDIOGUIDE.COPIED
										: strings.formatString(
												strings.DEX_AUDIOGUIDE
													.INVITE_CODE,
												redemptionCode ?? '',
										  )}
								</Text>
								<Text
									textStyle='ui.label.medium'
									color='#095730'
									className={css({
										fontWeight: '600',
										position: 'absolute',
										top: 0,
										left: 0,
										opacity: copied ? 1 : 0,
										transition: 'all 0.3s ease',
									})}
								>
									{strings.DEX_AUDIOGUIDE.COPIED}
								</Text>
							</Box>
							<Box
								display='flex'
								alignItems='center'
								justifyContent='center'
								width='16px'
								height='16px'
								transition='transform 0.3s ease'
							>
								<Copy />
							</Box>
						</Box>
						<Text
							textStyle='ui.label.small'
							color='semantic.text.grey.3'
							className={enterCodeText}
						>
							{strings.DEX_AUDIOGUIDE.ENTER_CODE}
						</Text>
					</Box>
				</Box>
				<Box display='flex' gap='12px' marginTop='16px'>
					<Button
						as='button'
						variant='tertiary'
						size='medium'
						primaryText='Download audioguide'
						onClick={handleDownloadAudioguide}
					/>
					<Button
						as='button'
						variant='tertiary'
						size='medium'
						btnType='black'
						primaryText='Share code'
						onClick={handleShareInvite}
						icon={<Share />}
						iconPosition='leading'
					/>
				</Box>
				<Box
					marginTop='16px'
					marginBottom='16px'
					borderTop='1px dashed'
					borderColor='core.grey.300'
				/>
				<Box display='flex' gap='12px' flexWrap='wrap'>
					{DEX_REDEMPTION_INSTRUCTIONS.map(instruction => (
						<Box key={instruction.id} display='flex' gap='6px'>
							<Image
								src={instruction.icon}
								alt={instruction.label}
								width={16}
								height={16}
							/>
							<Text
								textStyle='ui.label.regular.heavy'
								color='semantic.primary.black'
							>
								{instruction.label}
							</Text>
						</Box>
					))}
				</Box>
				<Box
					position='absolute'
					top={-12}
					right={-15}
					transform='rotate(-14.28deg)'
				>
					<OctagonImage
						url={venueDetails?.heroImage ?? ''}
						width={90}
						height={90}
						borderWidth={3.35}
					/>
				</Box>
				<Box position='absolute' top={47} right={52}>
					<Image
						src={HEADPHONE_IMAGE}
						alt='Headphone'
						width={32}
						height={32}
					/>
				</Box>
			</Box>
		</Box>
	);
};
