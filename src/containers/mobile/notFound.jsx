import React from 'react';
import EmbedSVG from 'Components/common/embedSVG';
import { PAGE_TYPE, SEARCH_LOCATION } from 'Constants/constants';
import SearchBox from 'Components/common/searchBox';
import AlertSvg from 'Static/svg/alert.svg';

const NotFound = () => (
	<div id='not-found-page'>
		<div id='main-fold-wrapper'>
			<div id='main-fold-content'>
				<div id='page-header'>
					<EmbedSVG path={AlertSvg} symbolID='notfound' />
					<h1>404</h1>
					<h2>The page you are looking for cannot be found</h2>
				</div>
			</div>
		</div>
		<div className='search-container'>
			<SearchBox
				currentPage={PAGE_TYPE.NOT_FOUND}
				searchLocation={SEARCH_LOCATION.MID}
			/>
		</div>
	</div>
);

export default NotFound;
