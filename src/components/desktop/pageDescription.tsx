import React from 'react';
import styled from 'styled-components';

const AboutUsMainWrapper = styled.div`
	.page-description-title {
		margin: 70px 0 30px;
		font-weight: 600;
		font-size: 4em !important;
		display: inline-block;
		max-width: 720px;
	}

	.page-description-content-wrapper {
		.page-description-content {
			font-size: 2em;
			color: gray;
			display: inline-block;
			max-width: 840px;
		}
	}
`;

const AboutUsMain: React.FC<Record<string, undefined>> = () => (
	<AboutUsMainWrapper className='page-description-wrapper'>
		<h2 className='page-description-title'>
			We're on a mission to make traveling more fun & spontaneous
		</h2>
		<div className='page-description-content-wrapper'>
			<p className='page-description-content'>
				At Headout, we want to help you rediscover the joy of traveling
				by bringing the best tours, activities and attractions....
			</p>
		</div>
	</AboutUsMainWrapper>
);

export default AboutUsMain;
