import React from 'react';
import AboutUsCollage from './aboutUsCollage';
import AboutUsJob from './aboutUsJob';
import ImageModal from '../../common/imageModal';
import InThePress from './inThePress';
import PageDescription from './pageDescription';
import ThreeSplitDescription from './threeSplitDescription';

const AboutUs = () => (
	<div className='about-us-wrapper'>
		<PageDescription />
		<ThreeSplitDescription />
		<AboutUsCollage />
		<AboutUsJob />
		<InThePress />
		<ImageModal />
	</div>
);

export default AboutUs;
