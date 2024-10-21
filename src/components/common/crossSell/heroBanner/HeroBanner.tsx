import { useSelector } from 'react-redux';

import Image from '@headout/aer/src/atoms/Image';

import Conditional from 'Components/common/conditional';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { getHeroBannerSVGUrl } from 'Utils/crossSell/baseUtils';
import { isWhitelabel as isWhitelabelledHost } from 'Utils/hostUtils';
import { getCurrentLanguageCode, getHost } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import {
	AddAnother,
	BannerContainer,
	elevateExperience,
	PoweredByHeadout,
	SaveBanner,
	Shimmer,
	ShimmerWrapper,
} from './styles';

const LOGO_URL =
	'https://cdn-imgix.headout.com/assets/images/cross-sell/headout.png';

interface IHeroBanner {
	showAddOnBanner: boolean;
	cityName: string;
}

const HeroBanner: React.FC<IHeroBanner> = props => {
	const { showAddOnBanner, cityName } = props;
	const { languageCode, host } = useSelector(state => ({
		languageCode: getCurrentLanguageCode(state),
		host: getHost(state),
	}));

	const isWhitelabel =
		isWhitelabelledHost({ host }) || (host ?? '').startsWith('book.');
	const heroBannerSVGUrl = getHeroBannerSVGUrl(languageCode);

	if (showAddOnBanner) {
		return (
			<BannerContainer $useWhiteBackground>
				<div className={elevateExperience}>
					<LH3 className='elevate-text'>
						<p className='regular-text'>
							{strings.RECOMMENDATIONS_PAGE.ELEVATE_YOUR_EXP_WITH}
						</p>{' '}
						<p className='pink-text'>
							{strings.RECOMMENDATIONS_PAGE.ADD_ONS}
						</p>
					</LH3>
				</div>
			</BannerContainer>
		);
	}

	return (
		<BannerContainer>
			<Conditional if={isWhitelabel}>
				<PoweredByHeadout>
					<LP className='powered-by'>
						{strings.RECOMMENDATIONS_PAGE.POWERED_BY}
					</LP>
					<Image
						src={LOGO_URL}
						className='headout-image'
						alt='Headout'
						loading='eager'
						priority
					/>
				</PoweredByHeadout>
			</Conditional>
			<SaveBanner>
				<Image
					src={heroBannerSVGUrl}
					alt='Get additional discount on your experience'
					loading='eager'
				/>
				<ShimmerWrapper>
					<Shimmer />
				</ShimmerWrapper>
			</SaveBanner>
			<AddAnother>
				<LP className='text'>
					{strings.formatString(
						strings.RECOMMENDATIONS_PAGE.ADD_NOW_SAVE_BIG,
						cityName,
					)}
				</LP>
			</AddAnother>
		</BannerContainer>
	);
};

export { HeroBanner };
