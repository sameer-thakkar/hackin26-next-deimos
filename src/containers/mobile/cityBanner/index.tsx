import React from 'react';

import Image from 'Components/common/image';

import { StyledBannerContainer } from './styles';

type TProps = {
	bannerUrl: string;
	bannerSubtext: string;
	cityName: string;
};

const CityBanner = ({ bannerUrl, bannerSubtext, cityName }: TProps) => {
	return (
		<StyledBannerContainer>
			<div className='banner-img-container'>
				<Image
					width={320}
					height={190}
					density={2.1}
					src={bannerUrl}
					alt={bannerSubtext}
					priority
				/>
			</div>
			<div className='banner-content-container'>
				<h1 className='banner-title'>{cityName}</h1>
				<h2 className='banner-subtext'>{bannerSubtext}</h2>
			</div>
		</StyledBannerContainer>
	);
};

export default CityBanner;
