import { useSelector } from 'react-redux';

import { Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';
import { css } from '@headout/pixie/css';

import { getDownloadAppAssets } from 'Utils/downloadAppAssets';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import fonts from 'Static/typography/fonts';

import { DROPS_AD_REDIRECTION_PAGE } from './constants';

const mainContainerDropsMarketing = css({
	display: 'flex',
	flexDirection: 'row',
	background: 'linear-gradient(to right, #FFDDE2, #FFF5EB)',
	height: '100vh',
	width: '100%',
	justifyContent: 'space-between',
	paddingLeft: '120px',
	paddingTop: '171px',
});

const onText = css({
	fontFamily: fonts.HALYARD.TEXT,
	fontWeight: fonts.FONT_WEIGHT.MEDIUM,
	fontSize: '28.8px',
	letterSpacing: '0px',
	textAlign: 'center',
	lineHeight: '36px',
});

const headerContainer = css({});

const headerLogoContainer = css({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: '10.8px',
	height: '39px',
	marginBottom: '8px',
});

const mainHeadingContainer = css({
	gap: '4px',
	marginBottom: '32px',
});

const qrCodeContainer = css({
	height: '347.39px',
	width: '757.79px',
	position: 'relative',
});

const qrCodeLinksContainer = css({
	backgroundColor: 'white',
	height: '131.4px',
	position: 'absolute',
	bottom: 0,
	left: 0,
	right: 0,
	borderRadius: '25.92px',
	boxShadow:
		'0px 2.16px 17.28px 0px #83013F0D, 0px 12.96px 34.56px 10.8px #83013F1A',
});

const qrCodeImage = css({
	position: 'absolute',
	left: '27px',
	bottom: 0,
});

const qrCodeLinks = css({
	display: 'flex',
	flexDirection: 'row',
	gap: '12px',
	position: 'absolute',
	right: '34.31px',
	height: '100%',
	justifyContent: 'center',
	alignItems: 'center',
});

const imageRightContainer = css({
	position: 'absolute',
	right: '0',
	top: '150px',
});

export const DropsAdRedirectionPage = ({
	cityName,
	priceDrop,
	percentageOff,
	rightImageUrl,
	qrCodeImageUrl,
}: {
	cityName: string;
	priceDrop: string;
	percentageOff: string;
	rightImageUrl: string;
	qrCodeImageUrl: string;
}) => {
	const translations = strings.DROPS_PAGE_3;
	const languageCode = useSelector(state =>
		getCurrentLanguageCode(state),
	)?.toLowerCase();

	const { PLAY_STORE_LINK, APP_STORE_LINK } =
		getDownloadAppAssets(languageCode);

	return (
		<div className={mainContainerDropsMarketing}>
			<div className={headerContainer}>
				<div className={headerLogoContainer}>
					<div>
						<Image
							url={DROPS_AD_REDIRECTION_PAGE.DROPS_LOGO}
							alt='Drops Logo'
							width={103.19}
							height={31.29}
						/>
					</div>
					<div>
						<Text
							className={onText}
							textStyle={'Semantics/UI Label/Large (Heavy)'}
							color='semantic.text.grey.1'
						>
							{translations.ON}
						</Text>
					</div>
					<div>
						<Image
							url={DROPS_AD_REDIRECTION_PAGE.HEADOUT_LOGO}
							alt='Headout Logo'
							width={169.79}
							height={25.93}
						/>
					</div>
				</div>
				<div className={mainHeadingContainer}>
					<Text
						textStyle={'Semantics/Display/Large'}
						color={'core.candy.700'}
					>
						{strings.formatString(translations.HEADING, priceDrop)}
					</Text>
					<Text
						textStyle={'Semantics/Subheading/Large'}
						color='semantic.text.grey.2'
					>
						{strings.formatString(
							translations.SUBHEADING,
							cityName,
							percentageOff,
						)}
					</Text>
				</div>
				<div className={qrCodeContainer}>
					<div className={qrCodeLinksContainer}>
						<div className={qrCodeLinks}>
							<a
								rel='noopener noreferrer'
								target='_blank'
								href={PLAY_STORE_LINK}
							>
								<Image
									url={
										DROPS_AD_REDIRECTION_PAGE.PLAY_STORE_BUTTON
									}
									alt='Play Store Button'
									width={191.25}
									height={65.66}
								/>
							</a>
							<a
								rel='noopener noreferrer'
								target='_blank'
								href={APP_STORE_LINK}
							>
								<Image
									url={
										DROPS_AD_REDIRECTION_PAGE.APP_STORE_BUTTON
									}
									alt='App Store Button'
									width={191.25}
									height={65.66}
								/>
							</a>
						</div>
					</div>
					<div className={qrCodeImage}>
						<Image
							url={qrCodeImageUrl}
							alt='App QR Code'
							width={278.87}
							height={322.21}
						/>
					</div>
				</div>
			</div>
			<div className={imageRightContainer}>
				<Image
					url={rightImageUrl}
					alt='Paris Experiences'
					width={549}
					height={680}
				/>
			</div>
		</div>
	);
};
