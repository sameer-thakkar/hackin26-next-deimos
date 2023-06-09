import React from 'react';

import { NotfoundSvg } from 'Assets/svg/alert/NotfoundSvg';

const NotFound = () => (
	<div id='not-found-page'>
		<div id='main-fold-wrapper'>
			<div id='main-fold-content'>
				<div id='page-header'>
					<NotfoundSvg />
					<h1>404</h1>
					<h2>The page you are looking for cannot be found</h2>
				</div>
			</div>
		</div>
	</div>
);

export default NotFound;
