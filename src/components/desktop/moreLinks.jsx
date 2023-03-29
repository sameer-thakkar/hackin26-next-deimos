import React from 'react';
import Link from 'next/link';

import { MORE_LINKS_LIST } from 'Constants/constants';

class MoreLinks extends React.Component {
	getItems = () =>
		MORE_LINKS_LIST.map((item, index) => (
			<div className='one-item' key={index}>
				<Link
					href={item.link}
					className='block'
					target='_blank'
					rel='noreferrer noopener'
				>
					<a className='block'>
						<span>{item.displayName}</span>
					</a>
				</Link>
			</div>
		));

	render() {
		const items = this.getItems();
		return <div className='extra-items-list'>{items}</div>;
	}
}

export default MoreLinks;
