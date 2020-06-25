import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import Conditional from '../core/common/conditional';

const HeaderCategoryLeaf = props => {
	const { to, displayName, href } = props;
	return (
		<Conditional if={to}>
			<Link prefetch={false} href={href} as={to}>
				<a className='leaf-link' rel='nofollow'>
					{displayName}
				</a>
			</Link>
		</Conditional>
	);
};

HeaderCategoryLeaf.propTypes = {
	to: PropTypes.string,
	displayName: PropTypes.string,
	href: PropTypes.string,
};

export default HeaderCategoryLeaf;
