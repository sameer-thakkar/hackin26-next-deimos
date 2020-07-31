import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';

class Tags extends React.Component {
	static propTypes = {
		tags: PropTypes.array.isRequired,
		urls: PropTypes.array.isRequired,
		openInNewTab: PropTypes.bool,
	};

	shouldComponentUpdate(nextProps) {
		return (
			nextProps.tags !== this.props.tags ||
			nextProps.urls !== this.props.urls
		);
	}

	getTagList() {
		return this.props.tags.map((tag, index) => {
			const url = this.props.urls[index];
			return (
				<Link
					prefetch={false}
					className='display-tag'
					key={index}
					href={url}
				>
					<a className='display-tag'>{tag}</a>
				</Link>
			);
		});
	}

	componentName = 'tags';

	render() {
		return <div className='tags-wrapper'>{this.getTagList()}</div>;
	}
}

export default Tags;
