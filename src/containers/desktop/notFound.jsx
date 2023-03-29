import React from 'react';

import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/common/feedSectionHeader';

import { NotfoundSvg } from 'Assets/svg/alert/NotfoundSvg';

import { strings } from 'Constants/strings';

const NotFoundElements = () => {
	return (
		<div id='not-found-page'>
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
		</div>
	);
};

export default NotFoundElements;
