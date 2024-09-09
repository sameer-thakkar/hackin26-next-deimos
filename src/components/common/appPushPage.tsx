import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Image from 'Components/common/image';

import { APP_PUSH_PAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const AppPushPageWrapper = styled.div`
	height: 100vh;
	background: ${colors.DARK_PURPLE};

	.inner-wrapper {
		margin: 0 auto;
		overflow: hidden;
		min-width: auto;
		max-width: 75rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-top: 3.0625rem;
	}

	.heart-eyes-icon {
		display: inline-block;
		margin: 0 0 0.125rem 0.5rem;
		vertical-align: middle;
	}

	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_LARGE)};
		color: ${colors.BRAND_COLORS.WHITE};
		position: relative;
		z-index: 20;
	}

	.city-pre-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		color: ${colors.BRAND_COLORS.WHITE};
		margin-bottom: 0.375rem;
	}

	.city-highlight {
		background-image: linear-gradient(160deg, #cd9cff 0%, #ff85bf 100%);
		-webkit-background-clip: text; /* For Safari/Chrome */
		background-clip: text;
		color: transparent;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.icon-container {
		display: flex;
		align-items: center;
		margin-top: 0.75rem;

		.icon-text {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
			color: ${colors.BRAND_COLORS.WHITE};
			margin-left: 0.625rem;
		}
	}

	.first-icon-row {
		margin-top: 1rem;
	}

	.download-container {
		display: flex;
		align-items: center;
		border-radius: 16px;
		background: ${colors.GREY_DS.G8};
		width: 18rem;
		margin-top: 5rem;

		.text-section {
			padding: 1.25rem;
			min-width: 10rem;
			max-width: 10rem;
		}

		.qr-text {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			color: ${colors.GREY_DS.G2};
		}
	}

	.qr-container {
		padding: 0.75rem;
		background: ${colors.DARK_PURPLE};
		border-radius: 0.75rem;
		border: 0.0625rem solid ${colors.GREY_DS.G8};
		max-width: 8.375rem;
	}

	.store-icon-container {
		display: flex;
		align-items: center;

		.store-icon-callout {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_HEAVY)};
			color: ${colors.GREY_DS.G2};
			margin-right: 0.375rem;
		}
	}

	.illustration-image {
		margin-right: -2.5rem;
	}

	.gradient-line {
		width: 114px;
		height: 1px;
		margin: 0.75rem 0;
		background: linear-gradient(
			90deg,
			#c1c1c1 0%,
			rgba(255, 255, 255, 0) 74.26%
		);
	}

	@media only screen and (max-height: 760px) {
		height: 100%;
	}

	@media only screen and (max-width: 940px) {
		.inner-wrapper {
			flex-direction: column;
		}
		.illustration-image {
			display: none;
		}
	}
`;

interface IAppPushPage {
	cityName: String;
}

const AppPushPage = ({ cityName }: IAppPushPage) => {
	return (
		<AppPushPageWrapper>
			<div className='inner-wrapper'>
				<div>
					{cityName && (
						<>
							<h2 className='city-pre-heading'>
								{strings.formatString(
									strings.APP_PAGE.CITY_LINE,
									<span className='city-highlight'>
										{cityName}
									</span>,
								)}
								<span className='heart-eyes-icon'>
									<Image
										width={20}
										height={20}
										src={APP_PUSH_PAGE.HEART_EYES_ICON_URL}
										alt='heart-eyes'
									/>
								</span>
							</h2>
						</>
					)}
					<h2 className='heading'>
						{strings.APP_PAGE.DOWNLOAD_APP_TO_ACCESS_TICKETS}
					</h2>

					<div className='icon-container first-icon-row'>
						<Image
							width={18}
							height={18}
							src={APP_PUSH_PAGE.COUPON_ICON_URL}
							alt='coupon'
						/>
						<p className='icon-text'>
							{strings.APP_PAGE.ACCESS_TICKET_OFFLINE}
						</p>
					</div>
					<div className='icon-container'>
						<Image
							width={18}
							height={18}
							src={APP_PUSH_PAGE.FLASH_ICON_URL}
							alt='flash'
						/>
						<p className='icon-text'>
							{strings.APP_PAGE.GET_REAL_TIME_INFO}
						</p>
					</div>
					<div className='icon-container'>
						<Image
							width={18}
							height={18}
							src={APP_PUSH_PAGE.HEART_ICON_URL}
							alt='heart'
						/>
						<p className='icon-text'>
							{strings.APP_PAGE.GET_APP_ONLY_DEALS}
						</p>
					</div>
					<div className='download-container'>
						<div className='text-section'>
							<p className='qr-text'>
								{strings.APP_PAGE.SCAN_TO_DOWNLOAD}
							</p>
							<div className='gradient-line' />

							<div className='store-icon-container'>
								<p className='store-icon-callout'>
									{strings.APP_PAGE.AVAILABLE_ON}
								</p>
								<Image
									width={36}
									height={15}
									src={APP_PUSH_PAGE.STORE_ICON_URL}
									alt='store icons'
								/>
							</div>
						</div>
						<div className='qr-container'>
							<Image
								width={110}
								height={110}
								src={APP_PUSH_PAGE.QR_SCANNER_URL}
								alt='scan QR'
							/>
						</div>
					</div>
				</div>
				<Image
					className='illustration-image'
					width={622}
					height={601}
					src={APP_PUSH_PAGE.TICKET_SCREEN_ILLUSTRATION_URL}
					alt='ticket screen'
				/>
			</div>
		</AppPushPageWrapper>
	);
};

export default AppPushPage;
