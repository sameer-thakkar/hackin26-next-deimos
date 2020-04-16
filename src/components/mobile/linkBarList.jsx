import React from 'react';
import PropTypes from 'prop-types';
import LinkBar from './linkBar';

/**
 * Shows category cards
 *
 * @author shivi
 */

class LinkBarList extends React.Component {
	static propTypes = {
		links: PropTypes.array.isRequired,
	};

	getCategoryCardList = () => {
		const externalLinks = this.props.links.map((link, index) => (
			<LinkBar
				title={link.displayName}
				imageSvg={link.imageSvg}
				key={index}
				clickUrlHref={link.clickUrlHref}
				clickUrl={link.clickUrl}
				className={link.className}
			/>
		));
		return <div className='external-links-wrapper'>{externalLinks}</div>;
	};

	render() {
		return this.getCategoryCardList();
	}
}

export default LinkBarList;
