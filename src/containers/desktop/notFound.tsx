import React from 'react';
import styled from 'styled-components';

import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/common/feedSectionHeader';

import { NotfoundSvg } from 'Assets/svg/alert/NotfoundSvg';

import { strings } from 'Constants/strings';

export const PageWrapper = styled.div`
	margin-top: 9.6em;
	padding-bottom: 5em;

	#main-fold-wrapper {
		align-items: center;
		display: flex;
		height: 40em;
		justify-content: center;
	}

	#page-header {
		align-items: center;
		display: flex;
		justify-content: center;
		margin: 0 auto;
		padding: 5em;
	}

	svg {
		height: 17.6em;
		margin-top: 2.6em;
		width: 30em;
	}

	#section-error-code {
		padding-right: 10em;
	}

	h1 {
		color: #cbcbcb;
		font-size: 18.4rem;
		font-weight: 900;
		line-height: 1;
	}

	h2 {
		color: #9a9a9a;
		margin-left: 0.2em;
	}
`;

const NotFoundElements = () => {
	return (
		<PageWrapper id='not-found-page'>
			<div id='main-fold-wrapper'>
				<div id='main-fold-content'>
					<div id='page-header'>
						<NotfoundSvg />
						<div id='section-error-code'>
							<h1>404</h1>
							<h2>
								The page you are looking for cannot be found
							</h2>
						</div>
					</div>
				</div>
			</div>
			<div className='core-column-container'>
				<FeedSectionHeader title={strings.CT_HEADER} />
				<CityCardList />
			</div>
		</PageWrapper>
	);
};

export default NotFoundElements;
