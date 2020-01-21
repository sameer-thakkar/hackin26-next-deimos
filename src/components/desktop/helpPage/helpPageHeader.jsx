import React from 'react';
import Logo from 'Containers/common/logo';

const Header = () => (
	<div id='help-page-header'>
		<div className='help-page-header'>
			<div id='header-logo-section'>
				<Logo clickUrl={'/'} whitewash={false} />
			</div>
		</div>
	</div>
);

export default Header;
