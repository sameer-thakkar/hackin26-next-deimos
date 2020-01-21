import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import Conditional from '../core/common/conditional';

const HeaderCategoryLeaf = props => {
	const { to, displayName } = props;
	return (
		<Conditional if={to}>
			<Link className='leaf-link' to={to} rel='nofollow'>
				{displayName}
			</Link>
		</Conditional>
	);
};

HeaderCategoryLeaf.propTypes = {
	to: PropTypes.string,
	displayName: PropTypes.string,
};

export default HeaderCategoryLeaf;
