import React from 'react';

import { Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';

import {
	DROPS_BOLT_ICON_URL,
	DROPS_HIGHLIGHTED_TEXT_LINE_URL,
	DROPS_SPARK_ICON_URL,
	DROPS_SUPPLY_ICON_URL,
} from 'Components/common/AppDrops/constants';

import { APP_PUSH_PAGE, DROPS_PROMOTION_PAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	downloadContainer,
	downloadTextContainer,
	dropsDetailsContainer,
	headingScanText,
	headingText,
	highlightedText,
	iconContainer,
	imageContainer,
	lineSvg,
	mainContainerDropsMarketing,
	qrContainer,
	stepContainer,
	stepItem,
	storeIconContainer,
	textLineImage,
} from './styles';

export const DropsPromotionPage = () => {
	const translations = strings.DROPS_PAGE;
	return (
		<div className={mainContainerDropsMarketing}>
			<div className={dropsDetailsContainer}>
				<Text
					className={headingText}
					textStyle={'Semantics/UI Label/Large (Heavy)'}
				>
					{translations.EPIC_EXPERIENCE}
				</Text>
				<div className={stepContainer}>
					<div className={stepItem}>
						<div className={iconContainer}>
							<Image
								url={DROPS_SPARK_ICON_URL}
								alt='download'
								width={24}
								height={24}
							/>
						</div>
						<Text
							as='span'
							textStyle={'Semantics/UI Label/Large'}
							color={'core.candy.700'}
						>
							{translations.DOWNLOAD_APP}
						</Text>
					</div>
					<div className={stepItem}>
						<div className={iconContainer}>
							<Image
								url={DROPS_SUPPLY_ICON_URL}
								alt='supply'
								width={24}
								height={24}
							/>
						</div>
						<Text
							as='span'
							textStyle={'Semantics/UI Label/Large'}
							color={'core.candy.700'}
						>
							{translations.JOIN_DAILY_AT}
							<span className={highlightedText}>
								{translations.AT_TIME}
								<img
									src={DROPS_HIGHLIGHTED_TEXT_LINE_URL}
									alt='highlighted-text-line'
									className={textLineImage}
									width={38}
								/>
							</span>
							{translations.WIN}
						</Text>
					</div>
					<div className={stepItem}>
						<div className={iconContainer}>
							<Image
								url={DROPS_BOLT_ICON_URL}
								alt='bolt'
								width={24}
								height={24}
							/>
						</div>
						<Text
							as='span'
							textStyle={'Semantics/UI Label/Large'}
							color={'core.candy.700'}
						>
							{translations.BOOK_NOW}
						</Text>
					</div>
				</div>
				<div className={downloadContainer}>
					<div className={downloadTextContainer}>
						<Text
							textStyle={'Semantics/UI Label/Large (Heavy)'}
							className={headingScanText}
						>
							{translations.SCAN_TO_DOWNLOAD}
						</Text>
						<div className={lineSvg}></div>
						<div className={storeIconContainer}>
							<Text>{translations.AVAILABLE_ON}</Text>
							<div style={{ height: 16, width: 38 }}>
								<Image
									width={38}
									height={16}
									url={APP_PUSH_PAGE.STORE_ICON_URL}
									alt='store icons'
								/>
							</div>
						</div>
					</div>
					<div className={qrContainer}>
						<Image
							width={124}
							height={124}
							url={APP_PUSH_PAGE.QR_SCANNER_URL}
							alt='scan QR'
						/>
					</div>
				</div>
			</div>
			<div className={imageContainer}>
				<Image
					width={641}
					height={559}
					url={DROPS_PROMOTION_PAGE.DROPS_APP_DISCOUNT_IMAGE}
					alt='scan QR'
				/>
			</div>
		</div>
	);
};
