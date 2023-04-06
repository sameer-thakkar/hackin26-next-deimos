import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';

type Props = {
    tags?: any[];
    urls?: any[];
    openInNewTab?: boolean;
};

class Tags extends React.Component<Props> {

	shouldComponentUpdate(nextProps: Props) {
		return (
			nextProps.tags !== this.props.tags ||
			nextProps.urls !== this.props.urls
		);
	}

	getTagList() {
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		return this.props.tags.map((tag, index) => {
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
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
