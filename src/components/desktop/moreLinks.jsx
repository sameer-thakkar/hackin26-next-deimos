import React from 'react';
import { Link } from 'react-router';
import { MORE_LINKS_LIST } from 'Constants/constants';

class MoreLinks extends React.Component {
	getItems = () =>
		MORE_LINKS_LIST.map((item, index) => (
			<div className='one-item' key={index}>
				<Link
					to={item.link}
					className='block'
					target='_blank'
					rel='noreferrer noopener'
				>
					<span>{item.displayName}</span>
				</Link>
			</div>
		));

	render() {
		const items = this.getItems();
		return <div className='extra-items-list'>{items}</div>;
	}
}

export default MoreLinks;
