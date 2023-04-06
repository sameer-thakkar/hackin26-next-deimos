import React from 'react';
import styled from 'styled-components';

import ImageModal from '../common/imageModal';

import AboutUsCollage from './aboutUsCollage';
import AboutUsJob from './aboutUsJob';
import InThePress from './inThePress';
import PageDescription from './pageDescription';
import ThreeSplitDescription from './threeSplitDescription';

const AboutUsWrapper = styled.div`
	padding: 60px 0;
	text-align: center;
`;

const AboutUs: React.FC<Record<string, undefined>> = () => {
	return (
		<AboutUsWrapper className='about-us-wrapper'>
			<PageDescription />
			<ThreeSplitDescription />
			<AboutUsCollage />
			<AboutUsJob />
			<InThePress />
			<ImageModal />
		</AboutUsWrapper>
	);
};

export default AboutUs;
